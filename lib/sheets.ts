import type { CalendarEvent } from "./types";

/**
 * Reads the community's planning spreadsheets. Both follow the same habit: a
 * heading row for each month ("MARCH 2026"), then rows whose first cell is a
 * hand-typed date such as "7th (Sat)", "3rd (Sun) to 10th (Sun)" or
 * "Aug 30th (Sun) to Sep 14th (Mon)".
 */

const MONTH_NAMES = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

export type UndatedEvent = { title: string; month: string };
export type ParsedCalendar = { events: CalendarEvent[]; undated: UndatedEvent[] };

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length > 0) rows.push([...row, cell]);
  return rows;
}

type Month = { year: number; month: number };

function parseMonthHeading(cell: string): Month | null {
  const match = /^\s*([a-z]+)\s+(\d{4})\s*$/i.exec(cell);
  const index = match ? MONTH_NAMES.indexOf(match[1].toLowerCase()) : -1;
  return match && index >= 0 ? { year: Number(match[2]), month: index + 1 } : null;
}

function iso(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  // Rejects dates that do not exist, such as 31 February.
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

/** "3rd (Sun) to 10th (Sun)" under a May 2026 heading → 2026-05-03 … 2026-05-10. */
export function parseDateCell(
  cell: string,
  heading: Month,
): { start: string; end: string } | null {
  const text = cell.replace(/\([^)]*\)?/g, " ");
  const pattern =
    /(?:\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+)?\b(\d{1,2})(?:st|nd|rd|th)?\b/gi;
  const found = [...text.matchAll(pattern)].slice(0, 2).map((m) => ({
    month: m[1]
      ? MONTH_NAMES.findIndex((name) => name.startsWith(m[1].toLowerCase())) + 1
      : null,
    day: Number(m[2]),
  }));
  if (found.length === 0) return null;

  const startMonth = found[0].month ?? heading.month;
  const startYear = startMonth - heading.month > 6 ? heading.year - 1 : heading.year;
  const start = iso(startYear, startMonth, found[0].day);
  if (!start) return null;
  if (found.length === 1) return { start, end: start };

  const endMonth = found[1].month ?? startMonth;
  const end = iso(endMonth < startMonth ? startYear + 1 : startYear, endMonth, found[1].day);
  return { start, end: end && end > start ? end : start };
}

function shortDate(date: string): string {
  const name = MONTH_NAMES[Number(date.slice(5, 7)) - 1];
  return `${name[0].toUpperCase()}${name.slice(1, 3)} ${Number(date.slice(8, 10))}`;
}

function makeEvent(
  id: number,
  range: { start: string; end: string },
  title: string,
  description: string,
  tag: string | null,
): CalendarEvent {
  const multiDay = range.end > range.start;
  return {
    id,
    title,
    description: description || null,
    location: null,
    startsAt: `${range.start}T00:00`,
    endsAt: multiDay ? `${range.end}T00:00` : null,
    allDay: true,
    // The sheets have no time column, so say nothing rather than "All day".
    timeLabel: multiDay ? `${shortDate(range.start)} – ${shortDate(range.end)}` : "",
    heroImage: null,
    cardImage: null,
    ministries: tag ? [tag] : [],
    people: [],
    updatedAt: "",
  };
}

function lines(cell: string | undefined): string[] {
  return (cell ?? "")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** Walks a sheet month by month, handing over each row that sits under a heading. */
function eachRow(
  rows: string[][],
  dateColumn: number,
  visit: (row: string[], heading: Month, index: number) => void,
) {
  let heading: Month | null = null;
  rows.forEach((row, index) => {
    const next = parseMonthHeading(row[dateColumn] ?? "");
    if (next) heading = next;
    else if (heading && row[dateColumn]?.trim()) visit(row, heading, index);
  });
}

const TEAMS: Record<string, string> = {
  "san damiano mission/liturgy": "liturgy",
  vocational: "vocational",
  "friends in need": "friends_in_need",
  kerygma: "kerygma",
  shepherdship: "shepherdship",
  liss: "liss",
  "apostolic office": "apostolic",
  events: "apostolic",
  "lc/cc": "life_covenant",
  "regional office": "mission",
  "local office": "mission",
  "shalom catholic community": "mission",
  diocese: "mission",
  holiday: "holiday",
};

/**
 * The community calendar: date, event, team, status. The sheet's remaining
 * columns are the leadership's own review notes and are never read, and
 * anything cancelled or postponed is left out.
 */
export function parseCommunityCalendar(csv: string): ParsedCalendar {
  const events: CalendarEvent[] = [];
  const undated: UndatedEvent[] = [];
  eachRow(parseCsv(csv), 1, (row, heading, index) => {
    const [, date, , team = "", status = ""] = row;
    const [title, ...rest] = lines(row[2]);
    if (!title || /cancell?ed|postponed/i.test(status)) return;
    const range = parseDateCell(date, heading);
    if (range) {
      const tag = TEAMS[team.trim().toLowerCase()] ?? null;
      events.push(makeEvent(index, range, title, rest.join("\n"), tag));
    } else {
      undated.push({ title, month: `${heading.year}-${String(heading.month).padStart(2, "0")}` });
    }
  });
  return { events, undated };
}

/**
 * The cell calendar: date, commitments, information. Night-vigil rotas ("From
 * 10 pm to 2 am: …") sit in the information column but belong to the
 * commitment beside them, so they become its description.
 */
export function parseCellCalendar(csv: string): ParsedCalendar {
  const events: CalendarEvent[] = [];
  const undated: UndatedEvent[] = [];
  eachRow(parseCsv(csv), 0, (row, heading, index) => {
    const [commitment, ...details] = lines(row[1]);
    const info = lines(row[2]);
    const isRota = (line: string) => Boolean(commitment) && /^from\s*\d/i.test(line);
    const notes = info.filter((line) => !isRota(line));
    const range = parseDateCell(row[0], heading);
    if (!range) {
      const month = `${heading.year}-${String(heading.month).padStart(2, "0")}`;
      for (const title of commitment ? [commitment, ...notes] : notes) {
        undated.push({ title, month });
      }
      return;
    }
    if (commitment) {
      const description = [...details, ...info.filter(isRota)].join("\n");
      events.push(makeEvent(index * 100, range, commitment, description, "commitment"));
    }
    notes.forEach((title, n) => {
      events.push(makeEvent(index * 100 + n + 1, range, title, "", "information"));
    });
  });
  return { events, undated };
}
