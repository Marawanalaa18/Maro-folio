import { NextResponse } from "next/server";
import { contactMessageSchema } from "@/lib/validation";
import { createContactMessage } from "@/lib/repository";
import { checkContactRateLimit } from "@/lib/local-store";

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "anonymous";

    if (!checkContactRateLimit(ip)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many messages sent recently. Please try again in a few minutes.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      // Silently succeed if honeypot tripped (bots think it worked)
      const websiteIssue = parsed.error.issues.find(
        (i) => i.path[0] === "website"
      );
      if (websiteIssue) {
        return NextResponse.json({ ok: true, id: "accepted" });
      }
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Validation failed.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const saved = await createContactMessage({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (err) {
    console.error("Contact submission error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to send your message right now. Please try again." },
      { status: 500 }
    );
  }
}
