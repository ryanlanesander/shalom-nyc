"use client";

import { useEffect, useState } from "react";
import { conflictFingerprint } from "@/lib/conflicts";
import { formatDateMedium } from "@/lib/dates";
import type { Conflict, ConflictKind } from "@/lib/types";

const STORAGE_KEY = "shalom.conflicts.dismissed";

const KIND_LABEL: Record<ConflictKind, [singular: string, plural: string]> = {
  person: ["person clash", "people clashes"],
  location: ["location clash", "location clashes"],
  ministry: ["ministry clash", "ministry clashes"],
  time: ["overlap", "overlaps"],
};

const KIND_COLOR: Record<ConflictKind, string> = {
  person: "#b65540",
  location: "#a2762a",
  ministry: "#3d6ea0",
  time: "#78895f",
};

export function ConflictReport({
  conflicts,
  onOpenEvent,
}: {
  conflicts: Conflict[];
  onOpenEvent: (id: number) => void;
}) {
  const fingerprint = conflictFingerprint(conflicts);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // The dismissal is remembered against the exact set of conflicts, so it
  // lifts by itself the moment the schedule changes.
  useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      setDismissed(null);
    }
    setReady(true);
  }, []);

  function dismiss() {
    setDismissed(fingerprint);
    try {
      window.localStorage.setItem(STORAGE_KEY, fingerprint);
    } catch {
      /* private browsing — the report simply comes back next time */
    }
  }

  function restore() {
    setDismissed(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* nothing to clear */
    }
  }

  if (!ready || conflicts.length === 0) return null;

  const counts = conflicts.reduce<Record<string, number>>((acc, c) => {
    acc[c.kind] = (acc[c.kind] ?? 0) + 1;
    return acc;
  }, {});

  if (dismissed === fingerprint) {
    return (
      <button
        type="button"
        onClick={restore}
        className="no-print flex w-full items-center gap-2 rounded-lg border border-gold-200/80 bg-vellum/50 px-3 py-1.5 text-left text-[12px] text-ink-soft transition hover:bg-vellum"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-pomegranate" aria-hidden="true" />
        {conflicts.length} conflict{conflicts.length === 1 ? "" : "s"} hidden
        <span className="ml-auto font-semibold text-marian-600 underline underline-offset-2">
          Show report
        </span>
      </button>
    );
  }

  return (
    <section className="rise no-print overflow-hidden rounded-xl border border-pomegranate/35 bg-white/80 shadow-vault">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-pomegranate/20 bg-pomegranate/6 px-4 py-2.5">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-pomegranate text-[11px] font-bold text-white">
          !
        </span>
        <h3 className="display text-[17px] font-medium text-pomegranate">
          {conflicts.length} conflict{conflicts.length === 1 ? "" : "s"} on the calendar
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(KIND_LABEL) as ConflictKind[])
            .filter((kind) => counts[kind])
            .map((kind) => (
              <span
                key={kind}
                className="rounded-full px-2 py-[1px] text-[10px] font-semibold"
                style={{ color: KIND_COLOR[kind], backgroundColor: `${KIND_COLOR[kind]}14` }}
              >
                {counts[kind]} {KIND_LABEL[kind][counts[kind] === 1 ? 0 : 1]}
              </span>
            ))}
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="ml-auto text-[11px] font-semibold text-ink-soft underline underline-offset-2 hover:text-ink"
        >
          Dismiss
        </button>
      </header>

      <ul className="thin-scroll max-h-72 divide-y divide-gold-200/60 overflow-y-auto">
        {conflicts.map((conflict) => (
          <li key={conflict.id} className="flex items-start gap-3 px-4 py-2.5">
            <span
              className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: KIND_COLOR[conflict.kind] }}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink">
                {conflict.summary}
                <span className="ml-2 text-[11px] font-normal text-ink-soft">
                  {formatDateMedium(conflict.date)}
                </span>
              </p>
              <p className="mt-0.5 text-[12px] leading-relaxed text-ink-soft">{conflict.detail}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              {conflict.eventIds.map((id, index) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpenEvent(id)}
                  className="rounded-full border border-gold-200 px-2 py-0.5 text-[11px] font-medium text-marian-600 transition hover:border-gold-400 hover:bg-gold-100"
                >
                  Open {index + 1}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
