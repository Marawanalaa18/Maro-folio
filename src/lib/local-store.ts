import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { PortfolioData, ActivityLog } from "./types";
import { INITIAL_SEED_DATA } from "./seed-data";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "portfolio.db.json");
const ADMIN_AUTH_PATH = path.join(DATA_DIR, "admin-auth.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readLocalStore(): PortfolioData {
  ensureDir();
  if (!fs.existsSync(DB_PATH)) {
    writeLocalStore(INITIAL_SEED_DATA);
    return structuredClone(INITIAL_SEED_DATA);
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as PortfolioData;
    return parsed;
  } catch {
    writeLocalStore(INITIAL_SEED_DATA);
    return structuredClone(INITIAL_SEED_DATA);
  }
}

export function writeLocalStore(data: PortfolioData): void {
  ensureDir();
  const tempPath = `${DB_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tempPath, DB_PATH);
}

export function appendActivity(
  data: PortfolioData,
  action: string,
  entity: string,
  summary: string
): void {
  const entry: ActivityLog = {
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    action,
    entity,
    summary,
    created_at: new Date().toISOString(),
  };
  data.activity_logs = [entry, ...(data.activity_logs || [])].slice(0, 40);
}

export interface LocalAdminRecord {
  email: string;
  passwordHash: string;
  salt: string;
  sessionSecret: string;
  createdAt: string;
}

export function readLocalAdminRecord(): LocalAdminRecord | null {
  ensureDir();
  if (!fs.existsSync(ADMIN_AUTH_PATH)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(ADMIN_AUTH_PATH, "utf-8")) as LocalAdminRecord;
  } catch {
    return null;
  }
}

export function writeLocalAdminRecord(record: LocalAdminRecord): void {
  ensureDir();
  const tempPath = `${ADMIN_AUTH_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(record, null, 2), "utf-8");
  fs.renameSync(tempPath, ADMIN_AUTH_PATH);
}

// Simple in-memory sliding window rate limiter for contact form submissions
const contactRateMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

export function checkContactRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (contactRateMap.get(key) || []).filter(
    (t) => now - t < RATE_WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    contactRateMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  contactRateMap.set(key, timestamps);
  return true;
}
