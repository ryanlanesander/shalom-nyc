import { compareEvents, eventDate, formatTimeRange, overlaps } from "./dates";
import type { CalendarEvent, Conflict } from "./types";
import { ministryLabel } from "./types";

function normalizeLocation(value: string | null): string {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function pairLabel(a: CalendarEvent, b: CalendarEvent): string {
  return `“${a.title}” (${formatTimeRange(a)}) and “${b.title}” (${formatTimeRange(b)})`;
}

/**
 * Every overlapping pair is examined for the four kinds of clash the parish
 * cares about. A pair can raise more than one conflict — the same two events
 * may collide on a person *and* a room.
 */
export function findConflicts(events: CalendarEvent[]): Conflict[] {
  const sorted = [...events].sort(compareEvents);
  const conflicts: Conflict[] = [];

  for (let i = 0; i < sorted.length; i += 1) {
    for (let j = i + 1; j < sorted.length; j += 1) {
      const a = sorted[i];
      const b = sorted[j];
      if (!overlaps(a, b)) continue;

      const ids = [a.id, b.id].sort((x, y) => x - y);
      const key = ids.join("-");
      const date = eventDate(a);
      let specific = false;

      const sharedPeople = a.people.filter((p) =>
        b.people.some((q) => q.personId === p.personId),
      );
      for (const person of sharedPeople) {
        specific = true;
        conflicts.push({
          id: `person:${person.personId}:${key}`,
          kind: "person",
          severity: "high",
          summary: `${person.name} is in two places at once`,
          detail: `${person.name} is listed on both ${pairLabel(a, b)}.`,
          date,
          eventIds: ids,
        });
      }

      const locA = normalizeLocation(a.location);
      const locB = normalizeLocation(b.location);
      if (locA && locA === locB) {
        specific = true;
        conflicts.push({
          id: `location:${locA}:${key}`,
          kind: "location",
          severity: "high",
          summary: `${a.location} is double-booked`,
          detail: `${pairLabel(a, b)} both claim ${a.location}.`,
          date,
          eventIds: ids,
        });
      }

      const sharedMinistries = a.ministries.filter((m) => b.ministries.includes(m));
      for (const m of sharedMinistries) {
        specific = true;
        conflicts.push({
          id: `ministry:${m}:${key}`,
          kind: "ministry",
          severity: "medium",
          summary: `${ministryLabel(m)} is stretched across two events`,
          detail: `${ministryLabel(m)} is tagged on both ${pairLabel(a, b)}.`,
          date,
          eventIds: ids,
        });
      }

      if (!specific) {
        conflicts.push({
          id: `time:${key}`,
          kind: "time",
          severity: "low",
          summary: "Two events overlap",
          detail: `${pairLabel(a, b)} run at the same time.`,
          date,
          eventIds: ids,
        });
      }
    }
  }

  const rank = { high: 0, medium: 1, low: 2 } as const;
  return conflicts.sort(
    (x, y) => rank[x.severity] - rank[y.severity] || x.date.localeCompare(y.date),
  );
}

/** Stable fingerprint of a conflict set, so a dismissal lifts when things change. */
export function conflictFingerprint(conflicts: Conflict[]): string {
  return conflicts
    .map((c) => c.id)
    .sort()
    .join("|");
}
