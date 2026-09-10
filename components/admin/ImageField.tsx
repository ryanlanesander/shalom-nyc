"use client";

import { useRef, useState } from "react";

export function ImageField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/uploads", { method: "POST", body });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Upload failed.");
      onChange(payload.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <label className="small-caps block text-[11px] font-semibold text-marian-600">
        {label} <span className="font-normal text-ink-soft/70">· optional</span>
      </label>
      <div className="mt-1.5 flex items-start gap-3">
        <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gold-200 bg-vellum/60">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold-300" fill="none" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.4" />
              <path d="M3 16l5-4 4 3 3-2 6 5" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
              <circle cx="9" cy="9.5" r="1.3" fill="currentColor" />
            </svg>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://… or leave blank"
            className="w-full rounded-lg border border-gold-200 bg-white/80 px-2.5 py-1.5 text-[13px] outline-none focus:border-gold-400"
          />
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy}
              className="text-[11px] font-semibold text-marian-600 underline underline-offset-2 hover:text-marian-800 disabled:opacity-50"
            >
              {busy ? "Uploading…" : "Upload an image"}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-[11px] font-semibold text-pomegranate underline underline-offset-2"
              >
                Remove
              </button>
            ) : null}
            <span className="text-[11px] text-ink-soft/70">{hint}</span>
          </div>
          {error ? <p className="mt-1 text-[11px] text-pomegranate">{error}</p> : null}
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
          />
        </div>
      </div>
    </div>
  );
}
