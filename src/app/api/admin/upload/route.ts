import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { ok: false, error: "Only JPG, PNG, WebP, or GIF images are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Image must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const storagePath = `projects/${filename}`;
      const { error } = await supabase.storage
        .from("portfolio-media")
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: false,
        });
      if (error) {
        return NextResponse.json(
          { ok: false, error: error.message },
          { status: 500 }
        );
      }
      const { data } = supabase.storage
        .from("portfolio-media")
        .getPublicUrl(storagePath);
      return NextResponse.json({ ok: true, url: data.publicUrl });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const targetPath = path.join(uploadDir, filename);
    fs.writeFileSync(targetPath, buffer);

    return NextResponse.json({ ok: true, url: `/uploads/${filename}` });
  } catch (err) {
    console.error("Image upload error:", err);
    return NextResponse.json(
      { ok: false, error: "Image upload failed." },
      { status: 500 }
    );
  }
}
