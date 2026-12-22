"use client";

import { headingForView } from "@/lib/dates";
import type { Tag, ViewMode } from "@/lib/types";
import { MINISTRIES } from "@/lib/types";
import { tint } from "@/lib/color";

const VIEWS: { id: ViewMode; label: string }[] = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];

export function Toolbar({
  view,
  anchor,
  onView,
  onStep,
  onToday,
  filters,
  onToggleFilter,
  actions,
  tags = MINISTRIES,
  tagsLabel = "Ministries",
}: {
  view: ViewMode;
  anchor: string;
  onView: (view: ViewMode) => void;
  onStep: (direction: -1 | 1) => void;
  onToday: () => void;
  filters: string[];
  onToggleFilter: (id: string) => void;
  actions?: React.ReactNode;
  tags?: readonly Tag[];
  tagsLabel?: string;
}) {
  return (
    <div className="no-print space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full border border-gold-200/90 bg-white/70">
            <button
              type="button"
              onClick={() => onStep(-1)}
              aria-label="Previous"
              className="flex h-8 w-8 items-center justify-center rounded-l-full text-marian-600 transition hover:bg-gold-100"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="h-4 w-px bg-gold-200" />
            <button
              type="button"
              onClick={() => onStep(1)}
              aria-label="Next"
              className="flex h-8 w-8 items-center justify-center rounded-r-full text-marian-600 transition hover:bg-gold-100"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <button
            type="button"
            onClick={onToday}
            className="small-caps rounded-full border border-gold-200/90 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-marian-600 transition hover:bg-gold-100"
          >
            Today
          </button>
          <h2 className="display ml-1 text-[22px] leading-tight font-medium text-marian-800 sm:text-[26px]">
            {headingForView(view, anchor)}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {actions}
          <div className="flex rounded-full border border-gold-200/90 bg-white/70 p-0.5">
            {VIEWS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onView(item.id)}
                aria-pressed={view === item.id}
                className={`small-caps rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  view === item.id
                    ? "bg-marian-600 text-cream shadow-sm"
                    : "text-marian-600 hover:bg-gold-100"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="small-caps text-[11px] font-semibold text-ink-soft/80">{tagsLabel}</span>
        {tags.map((m) => {
          const active = filters.length === 0 || filters.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onToggleFilter(m.id)}
              aria-pressed={filters.includes(m.id)}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition"
              style={{
                color: active ? m.accent : "#8a8378",
                backgroundColor: active ? tint(m.accent, 0.09) : "transparent",
                borderColor: active ? tint(m.accent, 0.32) : "rgba(138,131,120,0.25)",
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: active ? m.accent : "#c3bdb2" }}
                aria-hidden="true"
              />
              {m.label}
            </button>
          );
        })}
        {filters.length > 0 ? (
          <button
            type="button"
            onClick={() => onToggleFilter("__clear__")}
            className="text-[11px] font-medium text-marian-500 underline underline-offset-2 hover:text-marian-700"
          >
            Show all
          </button>
        ) : null}
      </div>
    </div>
  );
}
