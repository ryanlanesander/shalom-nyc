"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TauMark } from "@/components/marks";
import type { SessionUser } from "@/lib/types";

export function AdminHeader({
  user,
  onOpenTodos,
  todoOpen,
}: {
  user?: SessionUser | null;
  onOpenTodos?: () => void;
  todoOpen?: boolean;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-gold-300/70 bg-vellum/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        {/* The tau: you are in Admin mode. */}
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-400/70 bg-gold-100 shadow-vault"
            title="Admin mode"
          >
            <TauMark className="h-5 w-4 text-gold-700" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="small-caps block text-[10px] font-semibold text-gold-700">
              Admin mode
            </span>
            <Link
              href="/"
              className="display block text-[16px] font-medium text-marian-800 hover:text-gold-700"
            >
              <span className="sm:hidden">Shalom NYC</span>
              <span className="hidden sm:inline">Shalom Catholic Community</span>
            </Link>
          </span>
        </div>

        {user ? (
          <div className="flex items-center gap-2">
            {onOpenTodos ? (
              <button
                type="button"
                onClick={onOpenTodos}
                aria-pressed={todoOpen}
                className="small-caps flex items-center gap-1.5 rounded-full border border-gold-300 bg-white/80 px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-gold-700 transition hover:bg-white"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <path d="M2.5 4.5l1.5 1.5 2.5-2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M2.5 11l1.5 1.5L6.5 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M8.5 5h5M8.5 11.5h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                To do
              </button>
            ) : null}
            <Link
              href="/"
              className="small-caps hidden rounded-full px-3 py-1.5 text-[11px] font-semibold text-marian-600 transition hover:bg-gold-100 sm:block"
            >
              View public site
            </Link>
            <span className="hidden text-[12px] text-ink-soft sm:inline">{user.name}</span>
            <button
              type="button"
              onClick={() => void signOut()}
              disabled={signingOut}
              className="small-caps rounded-full border border-gold-300 bg-white/70 px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-marian-600 transition hover:bg-white disabled:opacity-50"
            >
              {signingOut ? "…" : "Sign out"}
            </button>
          </div>
        ) : (
          <Link
            href="/"
            className="small-caps rounded-full px-3 py-1.5 text-[11px] font-semibold text-marian-600 transition hover:bg-gold-100"
          >
            Back to the site
          </Link>
        )}
      </div>
    </header>
  );
}
