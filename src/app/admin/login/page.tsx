import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminSession, isLocalAdminConfigured } from "@/lib/auth";
import { getBackendMode } from "@/lib/env";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const mode = getBackendMode();
  const needsInitialSetup =
    mode === "local-store" && !isLocalAdminConfigured();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-6 py-16">
      <div className="mb-8 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio</span>
        </Link>
      </div>
      <AdminLoginForm mode={mode} needsInitialSetup={needsInitialSetup} />
    </main>
  );
}
