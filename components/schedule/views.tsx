"use client";

import { tint } from "@/lib/color";
import {
  MONTHS_LONG,
  WEEKDAYS_LONG,
  WEEKDAYS_SHORT,
  formatDayNumber,
  dayOfWeek,
  isSameMonth,
  monthCells,
  monthGrid,
  parseISODate,
  weekDates,
} from "@/lib/dates";
import type { CalendarEvent, Tag } from "@/lib/types";
import { MINISTRIES } from "@/lib/types";
import { Sprig } from "@/components/marks";
import { EventCard, EventChip } from "./EventCard";
import { accentFor } from "./MinistryChip";

export type ViewProps = {
  anchor: string;
  today: string;
  byDate: Map<string, CalendarEvent[]>;
  onSelect: (event: CalendarEvent) => void;
  onOpenDay: (date: string) => void;
  showPeople?: boolean;
  onCreate?: (date: string) => void;
  tags?: readonly Tag[];
};

function eventsOn(byDate: Map<string, CalendarEvent[]>, date: string): CalendarEvent[] {
  return byDate.get(date) ?? [];
}

function EmptyDay({ label = "Nothing on the calendar yet." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-gold-200 bg-vellum/50 px-6 py-10 text-center">
      <Sprig className="h-5 w-14 opacity-70" />
      <p className="script text-[15px] text-ink-soft">{label}</p>
    </div>
  );
}

function AddButton({ date, onCreate }: { date: string; onCreate?: (d: string) => void }) {
  if (!onCreate) return null;
  return (
    <button
      type="button"
      onClick={() => onCreate(date)}
      className="w-full rounded-lg border border-dashed border-gold-300/80 bg-vellum/40 px-3 py-2 text-[12px] font-medium text-gold-700 transition hover:border-gold-500 hover:bg-vellum"
    >
      + Add event
    </button>
  );
}

/* --------------------------------- day --------------------------------- */

export function DayView({ anchor, today, byDate, onSelect, showPeople, onCreate }: ViewProps) {
  const events = eventsOn(byDate, anchor);
  const { y, m } = parseISODate(anchor);
  const isToday = anchor === today;

  return (
    <div className="grid gap-6 md:grid-cols-[190px_1fr]">
      <div className="md:sticky md:top-24 md:self-start">
        <div
          className={`rounded-2xl border bg-white/70 p-5 text-center shadow-vault ${
            isToday ? "border-gold-400" : "border-gold-200/80"
          }`}
        >
          <div className="small-caps text-[12px] font-semibold text-marian-500">
            {WEEKDAYS_LONG[dayOfWeek(anchor)]}
          </div>
          <div className="display text-[64px] leading-none font-light text-marian-800">
            {formatDayNumber(anchor)}
          </div>
          <div className="small-caps mt-1 text-[12px] text-ink-soft">
            {MONTHS_LONG[m - 1]} {y}
          </div>
          <div className="gilded-rule my-3" />
          <div className="text-[12px] text-ink-soft">
            {events.length === 0
              ? "No events"
              : `${events.length} event${events.length > 1 ? "s" : ""}`}
          </div>
          {isToday ? (
            <div className="small-caps mt-2 text-[11px] font-semibold text-gold-600">Today</div>
          ) : null}
        </div>
      </div>

      <div className="space-y-3">
        {events.length === 0 ? <EmptyDay label="No events scheduled for this day." /> : null}
        {events.map((event) => (
          <EventCard key={event.id} event={event} onSelect={onSelect} showPeople={showPeople} />
        ))}
        <AddButton date={anchor} onCreate={onCreate} />
      </div>
    </div>
  );
}

/* --------------------------------- week -------------------------------- */

export function WeekView({
  anchor,
  today,
  byDate,
  onSelect,
  onOpenDay,
  showPeople,
  onCreate,
}: ViewProps) {
  const dates = weekDates(anchor);

  return (
    <>
      {/* Desktop: seven columns, the way a sacristy wall chart reads. */}
      <div className="hidden gap-2 lg:grid lg:grid-cols-7">
        {dates.map((date, index) => {
          const events = eventsOn(byDate, date);
          const isToday = date === today;
          return (
            <div
              key={date}
              className={`flex min-h-[220px] flex-col rounded-xl border bg-white/60 p-2 ${
                isToday ? "border-gold-400 bg-vellum/70" : "border-gold-200/70"
              }`}
            >
              <button
                type="button"
                onClick={() => onOpenDay(date)}
                className="mb-2 flex items-baseline justify-between rounded-md px-1 py-0.5 text-left hover:bg-gold-100/60"
              >
                <span className="small-caps text-[11px] font-semibold text-marian-500">
                  {WEEKDAYS_SHORT[index]}
                </span>
                <span
                  className={`display text-[20px] leading-none ${
                    isToday ? "font-semibold text-gold-700" : "text-marian-800"
                  }`}
                >
                  {formatDayNumber(date)}
                </span>
              </button>
              <div className="flex-1 space-y-1">
                {events.map((event) => (
                  <EventChip key={event.id} event={event} onSelect={onSelect} wrap />
                ))}
              </div>
              {onCreate ? (
                <button
                  type="button"
                  onClick={() => onCreate(date)}
                  className="mt-1 rounded-md py-1 text-[11px] text-gold-700 opacity-60 transition hover:bg-gold-100/70 hover:opacity-100"
                >
                  + Add
                </button>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Narrow screens: the same week as a scroll of days. */}
      <div className="space-y-5 lg:hidden">
        {dates.map((date, index) => {
          const events = eventsOn(byDate, date);
          const isToday = date === today;
          return (
            <section key={date}>
              <button
                type="button"
                onClick={() => onOpenDay(date)}
                className="mb-2 flex w-full items-baseline gap-2 border-b border-gold-200/80 pb-1 text-left"
              >
                <span
                  className={`display text-[22px] leading-none ${
                    isToday ? "font-semibold text-gold-700" : "text-marian-800"
                  }`}
                >
                  {formatDayNumber(date)}
                </span>
                <span className="small-caps text-[12px] font-semibold text-marian-500">
                  {WEEKDAYS_LONG[index]}
                </span>
                {isToday ? (
                  <span className="small-caps ml-auto text-[11px] font-semibold text-gold-600">
                    Today
                  </span>
                ) : null}
              </button>
              <div className="space-y-2">
                {events.length === 0 ? (
                  <p className="script px-1 py-2 text-[14px] text-ink-soft/80">Nothing scheduled.</p>
                ) : (
                  events.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onSelect={onSelect}
                      showPeople={showPeople}
                    />
                  ))
                )}
                <AddButton date={date} onCreate={onCreate} />
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

/* -------------------------------- month -------------------------------- */

export function MonthView({ anchor, today, byDate, onSelect, onOpenDay, onCreate }: ViewProps) {
  const weeks = monthGrid(anchor);
  const visible = weeks.filter(
    (week, index) => index < 5 || week.some((d) => isSameMonth(d, anchor)),
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-gold-200/80 bg-white/60 shadow-vault">
      <div className="grid grid-cols-7 border-b border-gold-200/80 bg-vellum/70">
        {WEEKDAYS_SHORT.map((day) => (
          <div
            key={day}
            className="small-caps px-2 py-2 text-center text-[11px] font-semibold text-marian-500"
          >
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden">{day[0]}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {visible.flat().map((date) => {
          const events = eventsOn(byDate, date);
          const outside = !isSameMonth(date, anchor);
          const isToday = date === today;
          const shown = events.slice(0, 3);
          return (
            <div
              key={date}
              className={`group relative min-h-[92px] border-r border-b border-gold-200/60 p-1.5 last:border-r-0 sm:min-h-[116px] ${
                outside ? "bg-marble/40" : "bg-white/40"
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onOpenDay(date)}
                  className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[12px] font-medium transition hover:bg-gold-100 ${
                    isToday
                      ? "bg-gold-400 text-white hover:bg-gold-500"
                      : outside
                        ? "text-ink-soft/45"
                        : "text-marian-800"
                  }`}
                >
                  {formatDayNumber(date)}
                </button>
                {onCreate ? (
                  <button
                    type="button"
                    onClick={() => onCreate(date)}
                    aria-label={`Add event on ${date}`}
                    className="rounded px-1 text-[13px] leading-none text-gold-600 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    +
                  </button>
                ) : null}
              </div>

              <div className="space-y-0.5">
                {shown.map((event) => (
                  <EventChip key={event.id} event={event} onSelect={onSelect} />
                ))}
                {events.length > shown.length ? (
                  <button
                    type="button"
                    onClick={() => onOpenDay(date)}
                    className="w-full px-1 text-left text-[10px] font-medium text-marian-500 hover:text-marian-700"
                  >
                    +{events.length - shown.length} more
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- year -------------------------------- */

export function YearView({ anchor, today, byDate, onOpenDay, tags = MINISTRIES }: ViewProps) {
  const { y } = parseISODate(anchor);

  const counts = new Map<string, number>();
  const ministryCounts = new Map<string, number>();
  const seen = new Set<number>();
  for (const [date, events] of byDate) {
    if (!date.startsWith(`${y}-`)) continue;
    counts.set(date, events.length);
    for (const event of events) {
      if (seen.has(event.id)) continue;
      seen.add(event.id);
      for (const m of event.ministries) {
        ministryCounts.set(m, (ministryCounts.get(m) ?? 0) + 1);
      }
    }
  }

  const total = seen.size;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-gold-200/80 bg-vellum/60 px-4 py-3">
        <span className="small-caps text-[12px] font-semibold text-marian-600">
          {total} event{total === 1 ? "" : "s"} in {y}
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {tags.map((m) => (
            <span key={m.id} className="inline-flex items-center gap-1.5 text-[12px] text-ink-soft">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: m.accent }}
                aria-hidden="true"
              />
              {m.label}
              <span className="font-semibold text-ink">{ministryCounts.get(m.id) ?? 0}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MONTHS_LONG.map((name, index) => {
          const cells = monthCells(y, index + 1);
          return (
            <div
              key={name}
              className="rounded-xl border border-gold-200/80 bg-white/60 p-3 shadow-vault"
            >
              <div className="mb-2 flex items-baseline justify-between">
                <button
                  type="button"
                  onClick={() => onOpenDay(`${y}-${String(index + 1).padStart(2, "0")}-01`)}
                  className="display text-[17px] font-medium text-marian-800 hover:text-gold-700"
                >
                  {name}
                </button>
              </div>
              <div className="grid grid-cols-7 gap-y-0.5 text-center">
                {WEEKDAYS_SHORT.map((d) => (
                  <div key={d} className="text-[9px] font-semibold text-marian-400">
                    {d[0]}
                  </div>
                ))}
                {cells.map((date, cellIndex) => {
                  if (!date) return <div key={`pad-${cellIndex}`} />;
                  const count = counts.get(date) ?? 0;
                  const isToday = date === today;
                  const dayEvents = eventsOn(byDate, date);
                  const accent = count > 0 ? accentFor(dayEvents[0].ministries) : null;
                  return (
                    <button
                      key={date}
                      type="button"
                      onClick={() => onOpenDay(date)}
                      title={
                        count > 0
                          ? `${count} event${count > 1 ? "s" : ""} — ${dayEvents
                              .map((e) => e.title)
                              .join(", ")}`
                          : undefined
                      }
                      className={`mx-auto flex h-[22px] w-[22px] items-center justify-center rounded-full text-[10px] transition hover:ring-1 hover:ring-gold-400 ${
                        isToday ? "ring-1 ring-gold-500" : ""
                      } ${count > 0 ? "font-semibold text-ink" : "text-ink-soft/60"}`}
                      style={
                        accent
                          ? {
                              backgroundColor: tint(accent, Math.min(0.12 + count * 0.14, 0.5)),
                            }
                          : undefined
                      }
                    >
                      {formatDayNumber(date)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
