"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { loginAction, setupAdminAction } from "@/lib/actions";

interface AdminLoginFormProps {
  mode: "supabase" | "local-store";
  needsInitialSetup: boolean;
}

export function AdminLoginForm({ mode, needsInitialSetup }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (needsInitialSetup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const result = needsInitialSetup
        ? await setupAdminAction(email, password)
        : await loginAction(email, password);

      if (!result.ok) {
        setError(result.error || "Authentication failed.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to reach server. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 md:p-10">
      <div className="flex items-center gap-2.5 text-[var(--accent-ink)]">
        {needsInitialSetup ? (
          <ShieldCheck className="h-4 w-4" />
        ) : (
          <Lock className="h-4 w-4" />
        )}
        <span className="font-display text-xs uppercase tracking-[0.18em]">
          {needsInitialSetup ? "Initial Local Admin Setup" : "Protected Admin CMS"}
        </span>
      </div>

      <h1 className="font-display mt-4 text-3xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
        {needsInitialSetup ? "Create Admin Account" : "Sign In"}
      </h1>

      <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
        {needsInitialSetup
          ? "No Supabase credentials or admin account were detected yet. Set your local administrator credentials (stored hashed with scrypt) to manage portfolio content."
          : mode === "supabase"
            ? "Sign in with your Supabase Auth administrator account."
            : "Running in Local Persistent Store mode. Connect Supabase in .env.local for PostgreSQL & Supabase Auth."}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]"
          >
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@beyondthecode.dev"
            className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            minLength={needsInitialSetup ? 8 : 1}
            autoComplete={needsInitialSetup ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={needsInitialSetup ? "Minimum 8 characters" : "••••••••"}
            className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        {needsInitialSetup ? (
          <div>
            <label
              htmlFor="admin-confirm-password"
              className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]"
            >
              Confirm Password
            </label>
            <input
              id="admin-confirm-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-xs font-medium text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 bg-[var(--accent)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Please wait...</span>
            </>
          ) : needsInitialSetup ? (
            "Initialize Admin Account"
          ) : (
            "Sign In to Dashboard"
          )}
        </button>
      </form>
    </div>
  );
}
