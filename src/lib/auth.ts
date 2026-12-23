import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "./env";
import { createSupabaseServerClient } from "./supabase/server";
import {
  readLocalAdminRecord,
  writeLocalAdminRecord,
  type LocalAdminRecord,
} from "./local-store";

const SESSION_COOKIE_NAME = "btc_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSession {
  email: string;
  mode: "supabase" | "local-store";
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getLocalSigningSecret(record: LocalAdminRecord | null): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  return record?.sessionSecret || "";
}

function createSignedToken(email: string, secret: string): string {
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ email, exp: expires })).toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function verifySignedToken(token: string, secret: string): string | null {
  if (!secret || !token.includes(".")) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { email?: string; exp?: number };
    if (!parsed.email || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed.email;
  } catch {
    return null;
  }
}

export function isLocalAdminConfigured(): boolean {
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) return true;
  return readLocalAdminRecord() !== null;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !user.email) return null;
      return { email: user.email, mode: "supabase" };
    } catch {
      return null;
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const record = readLocalAdminRecord();
  const secret = getLocalSigningSecret(record);
  const email = verifySignedToken(token, secret);
  if (!email) return null;

  return { email, mode: "local-store" };
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function setupInitialLocalAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured()) {
    return {
      ok: false,
      error: "Supabase Auth is active. Create admin users inside your Supabase dashboard.",
    };
  }
  if (isLocalAdminConfigured()) {
    return {
      ok: false,
      error: "An admin account is already configured. Please sign in.",
    };
  }
  if (!email || !email.includes("@")) {
    return { ok: false, error: "Please provide a valid email address." };
  }
  if (password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters long." };
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, salt);
  const sessionSecret = crypto.randomBytes(32).toString("hex");

  const record: LocalAdminRecord = {
    email: email.trim().toLowerCase(),
    passwordHash,
    salt,
    sessionSecret,
    createdAt: new Date().toISOString(),
  };
  writeLocalAdminRecord(record);

  const secret = getLocalSigningSecret(record);
  const token = createSignedToken(record.email, secret);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://"),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return { ok: true };
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }

  // Env-configured local admin
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const expectedEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
    if (
      normalizedEmail !== expectedEmail ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return { ok: false, error: "Invalid email or password." };
    }
    const secret =
      process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
        ? process.env.SESSION_SECRET
        : crypto
            .createHash("sha256")
            .update(`${expectedEmail}:${process.env.ADMIN_PASSWORD}`)
            .digest("hex");

    const token = createSignedToken(expectedEmail, secret);
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://"),
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return { ok: true };
  }

  // File-stored local admin record
  const record = readLocalAdminRecord();
  if (!record) {
    return {
      ok: false,
      error: "No admin account is set up yet. Complete initial setup first.",
    };
  }
  if (normalizedEmail !== record.email) {
    return { ok: false, error: "Invalid email or password." };
  }
  const computedHash = hashPassword(password, record.salt);
  if (!timingSafeHexEqual(computedHash, record.passwordHash)) {
    return { ok: false, error: "Invalid email or password." };
  }

  const secret = getLocalSigningSecret(record);
  const token = createSignedToken(record.email, secret);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return { ok: true };
}

export async function logoutAdmin(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
