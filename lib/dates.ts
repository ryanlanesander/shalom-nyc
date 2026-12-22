import type { CalendarEvent, ViewMode } from "./types";

export const TIME_ZONE = "America/New_York";

export const WEEKDAYS_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Today in the parish's own time zone, as YYYY-MM-DD. */
export function todayISO(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return parts;
}

/** Current wall clock in the parish's time zone, as YYYY-MM-DDTHH:mm. */
export function nowLocal(): string {
  const f = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
  return `${todayISO()}T${f}`;
}

export function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function parseISODate(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { y, m, d };
}

export function toISODate(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

function toUTC(iso: string): number {
  const { y, m, d } = parseISODate(iso);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms: number): string {
  const dt = new Date(ms);
  return toISODate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function addDays(iso: string, days: number): string {
  return fromUTC(toUTC(iso) + days * 86400000);
}

export function addMonths(iso: string, months: number): string {
  const { y, m, d } = parseISODate(iso);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const nd = Math.min(d, daysInMonth(ny, nm));
  return toISODate(ny, nm, nd);
}

export function addYears(iso: string, years: number): string {
  const { y, m, d } = parseISODate(iso);
  const nd = Math.min(d, daysInMonth(y + years, m));
  return toISODate(y + years, m, nd);
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** 0 = Sunday … 6 = Saturday */
export function dayOfWeek(iso: string): number {
  return new Date(toUTC(iso)).getUTCDay();
}

export function startOfWeek(iso: string): string {
  return addDays(iso, -dayOfWeek(iso));
}

export function endOfWeek(iso: string): string {
  return addDays(startOfWeek(iso), 6);
}

export function startOfMonth(iso: string): string {
  const { y, m } = parseISODate(iso);
  return toISODate(y, m, 1);
}

export function endOfMonth(iso: string): string {
  const { y, m } = parseISODate(iso);
  return toISODate(y, m, daysInMonth(y, m));
}

export function weekDates(iso: string): string[] {
  const start = startOfWeek(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Six-week grid covering the month, Sunday first. */
export function monthGrid(iso: string): string[][] {
  const first = startOfMonth(iso);
  const gridStart = startOfWeek(first);
  const weeks: string[][] = [];
  for (let w = 0; w < 6; w += 1) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(gridStart, w * 7 + i)));
  }
  return weeks;
}

/** Day cells of a single month, padded with nulls to align the first weekday. */
export function monthCells(y: number, m: number): (string | null)[] {
  const first = toISODate(y, m, 1);
  const lead = dayOfWeek(first);
  const count = daysInMonth(y, m);
  return [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => toISODate(y, m, i + 1)),
  ];
}

export function rangeForView(view: ViewMode, anchor: string): { start: string; end: string } {
  switch (view) {
    case "day":
      return { start: anchor, end: anchor };
    case "week":
      return { start: startOfWeek(anchor), end: endOfWeek(anchor) };
    case "month": {
      const grid = monthGrid(anchor);
      return { start: grid[0][0], end: grid[5][6] };
    }
    case "year": {
      const { y } = parseISODate(anchor);
      return { start: toISODate(y, 1, 1), end: toISODate(y, 12, 31) };
    }
  }
}

export function stepAnchor(view: ViewMode, anchor: string, direction: -1 | 1): string {
  switch (view) {
    case "day":
      return addDays(anchor, direction);
    case "week":
      return addDays(anchor, 7 * direction);
    case "month":
      return addMonths(startOfMonth(anchor), direction);
    case "year":
      return addYears(anchor, direction);
  }
}

export function isSameMonth(a: string, b: string): boolean {
  return a.slice(0, 7) === b.slice(0, 7);
}

export function eventDate(event: CalendarEvent): string {
  return event.startsAt.slice(0, 10);
}

/** Minutes since midnight for a naive YYYY-MM-DDTHH:mm value. */
export function minutesOfDay(stamp: string): number {
  const time = stamp.slice(11, 16);
  if (!time) return 0;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Absolute minute index, so overlap maths works across midnight boundaries. */
export function absoluteMinutes(stamp: string): number {
  return Math.floor(toUTC(stamp) / 60000) + minutesOfDay(stamp);
}

export function eventSpan(event: CalendarEvent): { start: number; end: number } {
  const start = absoluteMinutes(event.startsAt);
  if (event.allDay) return { start: absoluteMinutes(eventDate(event) + "T00:00"), end: absoluteMinutes(eventDate(event) + "T00:00") + 1439 };
  const end = event.endsAt ? absoluteMinutes(event.endsAt) : start + 60;
  return { start, end: Math.max(end, start + 1) };
}

export function overlaps(a: CalendarEvent, b: CalendarEvent): boolean {
  const sa = eventSpan(a);
  const sb = eventSpan(b);
  return sa.start < sb.end && sb.start < sa.end;
}

export function formatTime(stamp: string | null | undefined): string {
  if (!stamp) return "";
  const time = stamp.slice(11, 16);
  if (!time) return "";
  let [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return m === 0 ? `${h}${suffix}` : `${h}:${pad(m)}${suffix}`;
}

export function formatTimeRange(event: CalendarEvent): string {
  if (event.timeLabel !== undefined) return event.timeLabel;
  if (event.allDay) return "All day";
  const start = formatTime(event.startsAt);
  const end = event.endsAt ? formatTime(event.endsAt) : "";
  return end ? `${start} – ${end}` : start;
}

export function formatDateLong(iso: string): string {
  const { y, m, d } = parseISODate(iso);
  return `${WEEKDAYS_LONG[dayOfWeek(iso)]}, ${MONTHS_LONG[m - 1]} ${d}, ${y}`;
}

export function formatDateMedium(iso: string): string {
  const { y, m, d } = parseISODate(iso);
  return `${MONTHS_LONG[m - 1]} ${d}, ${y}`;
}

export function formatDayNumber(iso: string): number {
  return parseISODate(iso).d;
}

export function headingForView(view: ViewMode, anchor: string): string {
  const { y, m } = parseISODate(anchor);
  switch (view) {
    case "day":
      return formatDateLong(anchor);
    case "week": {
      const start = startOfWeek(anchor);
      const end = endOfWeek(anchor);
      const s = parseISODate(start);
      const e = parseISODate(end);
      if (s.y !== e.y) return `${MONTHS_LONG[s.m - 1]} ${s.d}, ${s.y} – ${MONTHS_LONG[e.m - 1]} ${e.d}, ${e.y}`;
      if (s.m !== e.m) return `${MONTHS_LONG[s.m - 1]} ${s.d} – ${MONTHS_LONG[e.m - 1]} ${e.d}, ${e.y}`;
      return `${MONTHS_LONG[s.m - 1]} ${s.d} – ${e.d}, ${e.y}`;
    }
    case "month":
      return `${MONTHS_LONG[m - 1]} ${y}`;
    case "year":
      return String(y);
  }
}

export function compareEvents(a: CalendarEvent, b: CalendarEvent): number {
  if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
  if (a.startsAt !== b.startsAt) return a.startsAt < b.startsAt ? -1 : 1;
  return a.title.localeCompare(b.title);
}

export function groupByDate(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const first = eventDate(event);
    // All-day events that run over several days appear on each of them.
    const last = event.allDay && event.endsAt ? event.endsAt.slice(0, 10) : first;
    let key = first;
    do {
      const list = map.get(key);
      if (list) list.push(event);
      else map.set(key, [event]);
      key = addDays(key, 1);
    } while (key <= last);
  }
  for (const list of map.values()) list.sort(compareEvents);
  return map;
}
