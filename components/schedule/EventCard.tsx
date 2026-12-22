"use client";

import { tint } from "@/lib/color";
import { formatTimeRange } from "@/lib/dates";
import type { CalendarEvent } from "@/lib/types";
import { MinistryChip, accentFor } from "./MinistryChip";

export function PinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M8 1.8c-2.4 0-4.3 1.9-4.3 4.2C3.7 9.3 8 14.2 8 14.2s4.3-4.9 4.3-8.2c0-2.3-1.9-4.2-4.3-4.2Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="8" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function PeopleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <circle cx="6" cy="5.4" r="2.4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M1.9 13.4c.4-2.2 2.1-3.6 4.1-3.6s3.7 1.4 4.1 3.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M11 3.4a2.3 2.3 0 0 1 0 4.3M11.6 9.9c1.5.3 2.6 1.6 2.9 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function EventCard({
  event,
  onSelect,
  showPeople = false,
}: {
  event: CalendarEvent;
  onSelect: (event: CalendarEvent) => void;
  showPeople?: boolean;
}) {
  const accent = accentFor(event.ministries);

  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      className="group relative flex w-full gap-4 overflow-hidden rounded-xl border border-gold-200/80 bg-white/75 p-3 text-left shadow-vault transition hover:-translate-y-px hover:border-gold-300 hover:bg-white hover:shadow-lifted sm:p-4"
    >
      <span
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />

      {event.cardImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.cardImage}
          alt=""
          className="hidden h-[72px] w-[104px] shrink-0 rounded-lg border border-gold-200/70 object-cover sm:block"
        />
      ) : null}

      <div className="min-w-0 flex-1 pl-2">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {formatTimeRange(event) ? (
            <span className="small-caps text-[12px] font-semibold text-gold-600">
              {formatTimeRange(event)}
            </span>
          ) : null}
          {event.location ? (
            <span className="inline-flex items-center gap-1 text-[12px] text-ink-soft">
              <PinIcon className="h-3 w-3 text-marian-400" />
              {event.location}
            </span>
          ) : null}
        </div>

        <h3 className="display mt-0.5 line-clamp-2 text-[19px] leading-tight font-medium text-marian-800">
          {event.title}
        </h3>

        {event.description ? (
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
            {event.description}
          </p>
        ) : null}

        {event.ministries.length > 0 || (showPeople && event.people.length > 0) ? (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {event.ministries.map((m) => (
              <MinistryChip key={m} id={m} size="sm" />
            ))}
            {showPeople && event.people.length > 0 ? (
              <span
                className="inline-flex items-center gap-1 rounded-full border px-2 py-[1px] text-[10px] text-ink-soft"
                style={{
                  borderColor: tint("#5b544a", 0.22),
                  backgroundColor: tint("#5b544a", 0.05),
                }}
              >
                <PeopleIcon className="h-3 w-3" />
                {event.people.length === 1
                  ? event.people[0].name
                  : `${event.people.length} people`}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </button>
  );
}

/** The slim bar used inside week, month and year grids. */
export function EventChip({
  event,
  onSelect,
  showTime = true,
  wrap = false,
}: {
  event: CalendarEvent;
  onSelect: (event: CalendarEvent) => void;
  showTime?: boolean;
  /** Let long titles run onto more lines instead of cutting them short. */
  wrap?: boolean;
}) {
  const accent = accentFor(event.ministries);
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      title={[formatTimeRange(event), event.title, event.location].filter(Boolean).join(" · ")}
      className="flex w-full items-center gap-1.5 rounded-md border px-1.5 py-1 text-left text-[11px] leading-tight transition hover:shadow-sm"
      style={{
        backgroundColor: tint(accent, 0.08),
        borderColor: tint(accent, 0.28),
      }}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />
      {showTime && !event.allDay ? (
        <span className="shrink-0 font-semibold" style={{ color: accent }}>
          {formatTimeRange(event).split(" – ")[0]}
        </span>
      ) : null}
      <span className={`min-w-0 text-ink ${wrap ? "line-clamp-4 break-words" : "truncate"}`}>{event.title}</span>
    </button>
  );
}
