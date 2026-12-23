import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-6 text-center">
      <p className="font-display text-xs uppercase tracking-[0.2em] text-[var(--accent-ink)]">
        404 / Not Found
      </p>
      <h1 className="font-display mt-4 text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)] md:text-6xl">
        Page not found.
      </h1>
      <p className="mt-4 max-w-md text-sm text-[var(--text-secondary)]">
        The page or project you are looking for does not exist or is currently saved as a draft.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 border border-[var(--border-strong)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Return Home</span>
      </Link>
    </main>
  );
}
