"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MarianMark } from "@/components/marks";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not sign you in.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign you in.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm px-5 py-16">
      <div className="rounded-2xl border border-gold-200/80 bg-white/70 p-7 shadow-vault">
        <MarianMark className="mx-auto h-24 w-20" />
        <h1 className="display mt-3 text-center text-[24px] font-medium text-marian-800">
          Admin sign in
        </h1>
        <p className="mt-1 text-center text-[13px] text-ink-soft">
          For the core team who keep the calendar.
        </p>

        <form className="mt-6 space-y-3" onSubmit={submit}>
          <div>
            <label className="small-caps block text-[11px] font-semibold text-marian-600" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-gold-200 bg-white/80 px-3 py-2 text-[14px] outline-none focus:border-gold-400"
            />
          </div>
          <div>
            <label className="small-caps block text-[11px] font-semibold text-marian-600" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-gold-200 bg-white/80 px-3 py-2 text-[14px] outline-none focus:border-gold-400"
            />
          </div>

          {error ? (
            <p className="rounded-lg border border-pomegranate/40 bg-pomegranate/8 px-3 py-2 text-[13px] text-pomegranate">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="small-caps w-full rounded-full bg-marian-600 px-5 py-2.5 text-[12px] font-semibold text-cream shadow-vault transition hover:bg-marian-700 disabled:opacity-50"
          >
            {busy ? "Signing in…" : "Enter admin mode"}
          </button>
        </form>
      </div>
    </div>
  );
}
