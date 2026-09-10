import type { EventInput } from "./types";
import { MINISTRIES } from "./types";

const STAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const KNOWN_MINISTRIES = new Set<string>(MINISTRIES.map((m) => m.id));

export class ValidationError extends Error {}

function text(value: unknown, max = 2000): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

/** Only same-origin uploads and plain http(s) links may reach an <img src>. */
function imageRef(value: unknown): string | null {
  const raw = text(value, 600);
  if (!raw) return null;
  if (raw.startsWith("/")) return raw.startsWith("//") ? null : raw;
  if (/^https?:\/\//i.test(raw)) return raw;
  throw new ValidationError("Image links must start with https:// or /uploads/");
}

export function parseEventInput(body: unknown): EventInput {
  if (!body || typeof body !== "object") throw new ValidationError("Missing event body");
  const raw = body as Record<string, unknown>;

  const title = text(raw.title, 200);
  if (!title) throw new ValidationError("An event needs a title");

  const allDay = raw.allDay === true;
  let startsAt = typeof raw.startsAt === "string" ? raw.startsAt.trim() : "";
  if (DATE_ONLY.test(startsAt)) startsAt = `${startsAt}T00:00`;
  if (!STAMP.test(startsAt)) throw new ValidationError("Start time must look like 2026-09-13T19:00");

  let endsAt: string | null = null;
  if (!allDay && typeof raw.endsAt === "string" && raw.endsAt.trim()) {
    let candidate = raw.endsAt.trim();
    if (DATE_ONLY.test(candidate)) candidate = `${candidate}T00:00`;
    if (!STAMP.test(candidate)) throw new ValidationError("End time must look like 2026-09-13T21:00");
    if (candidate <= startsAt) throw new ValidationError("The end time must come after the start time");
    endsAt = candidate;
  }

  const ministries = Array.isArray(raw.ministries)
    ? Array.from(
        new Set(
          raw.ministries.filter(
            (m): m is string => typeof m === "string" && KNOWN_MINISTRIES.has(m),
          ),
        ),
      )
    : [];

  const people = Array.isArray(raw.people)
    ? raw.people
        .map((entry) => {
          const item = entry as Record<string, unknown>;
          const personId = Number(item?.personId);
          if (!Number.isInteger(personId) || personId <= 0) return null;
          return { personId, role: text(item?.role, 80) };
        })
        .filter((p): p is { personId: number; role: string | null } => p !== null)
    : [];

  return {
    title,
    description: text(raw.description, 4000),
    location: text(raw.location, 200),
    startsAt: allDay ? `${startsAt.slice(0, 10)}T00:00` : startsAt,
    endsAt,
    allDay,
    heroImage: imageRef(raw.heroImage),
    cardImage: imageRef(raw.cardImage),
    ministries,
    people,
  };
}

export function parsePersonInput(body: unknown) {
  if (!body || typeof body !== "object") throw new ValidationError("Missing person body");
  const raw = body as Record<string, unknown>;
  const name = text(raw.name, 120);
  if (!name) throw new ValidationError("A person needs a name");
  return {
    name,
    email: text(raw.email, 200),
    phone: text(raw.phone, 60),
    note: text(raw.note, 200),
  };
}
