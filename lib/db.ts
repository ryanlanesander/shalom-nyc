import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SCHEMA } from "./schema.mjs";
import type { CalendarEvent, EventInput, Person } from "./types";
import { MINISTRIES } from "./types";

const DB_PATH =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "shalom.db");

let instance: Database.Database | null = null;

export function db(): Database.Database {
  if (instance) return instance;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const conn = new Database(DB_PATH);
  conn.pragma("journal_mode = WAL");
  conn.pragma("foreign_keys = ON");
  migrate(conn);
  instance = conn;
  return conn;
}

function migrate(conn: Database.Database) {
  conn.exec(SCHEMA);
}

/* ----------------------------- events ----------------------------- */

type EventRow = {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  starts_at: string;
  ends_at: string | null;
  all_day: number;
  hero_image: string | null;
  card_image: string | null;
  updated_at: string;
};

function hydrate(rows: EventRow[]): CalendarEvent[] {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");

  const ministryRows = db()
    .prepare(
      `SELECT event_id, ministry FROM event_ministries WHERE event_id IN (${placeholders})`,
    )
    .all(...ids) as { event_id: number; ministry: string }[];

  const peopleRows = db()
    .prepare(
      `SELECT ep.event_id, ep.person_id, ep.role, p.name
         FROM event_people ep
         JOIN people p ON p.id = ep.person_id
        WHERE ep.event_id IN (${placeholders})
     ORDER BY p.name COLLATE NOCASE`,
    )
    .all(...ids) as {
    event_id: number;
    person_id: number;
    role: string | null;
    name: string;
  }[];

  const order = new Map(MINISTRIES.map((m, i) => [m.id as string, i]));

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    allDay: row.all_day === 1,
    heroImage: row.hero_image,
    cardImage: row.card_image,
    updatedAt: row.updated_at,
    ministries: ministryRows
      .filter((m) => m.event_id === row.id)
      .map((m) => m.ministry)
      .sort((a, b) => (order.get(a) ?? 99) - (order.get(b) ?? 99)),
    people: peopleRows
      .filter((p) => p.event_id === row.id)
      .map((p) => ({ personId: p.person_id, name: p.name, role: p.role })),
  }));
}

const EVENT_COLUMNS = `id, title, description, location, starts_at, ends_at,
  all_day, hero_image, card_image, updated_at`;

/** Events whose start date falls between two inclusive YYYY-MM-DD bounds. */
export function listEvents(startDate: string, endDate: string): CalendarEvent[] {
  const rows = db()
    .prepare(
      `SELECT ${EVENT_COLUMNS} FROM events
        WHERE substr(starts_at, 1, 10) BETWEEN ? AND ?
     ORDER BY starts_at, title`,
    )
    .all(startDate, endDate) as EventRow[];
  return hydrate(rows);
}

export function listAllEvents(): CalendarEvent[] {
  const rows = db()
    .prepare(`SELECT ${EVENT_COLUMNS} FROM events ORDER BY starts_at, title`)
    .all() as EventRow[];
  return hydrate(rows);
}

export function getEvent(id: number): CalendarEvent | null {
  const row = db()
    .prepare(`SELECT ${EVENT_COLUMNS} FROM events WHERE id = ?`)
    .get(id) as EventRow | undefined;
  return row ? hydrate([row])[0] : null;
}

function writeRelations(id: number, input: EventInput) {
  const conn = db();
  if (input.ministries) {
    conn.prepare(`DELETE FROM event_ministries WHERE event_id = ?`).run(id);
    const insert = conn.prepare(
      `INSERT OR IGNORE INTO event_ministries (event_id, ministry) VALUES (?, ?)`,
    );
    for (const m of input.ministries) insert.run(id, m);
  }
  if (input.people) {
    conn.prepare(`DELETE FROM event_people WHERE event_id = ?`).run(id);
    const insert = conn.prepare(
      `INSERT OR REPLACE INTO event_people (event_id, person_id, role) VALUES (?, ?, ?)`,
    );
    for (const p of input.people) insert.run(id, p.personId, p.role ?? null);
  }
}

export function createEvent(input: EventInput): CalendarEvent {
  const conn = db();
  const run = conn.transaction((data: EventInput) => {
    const info = conn
      .prepare(
        `INSERT INTO events
          (title, description, location, starts_at, ends_at, all_day, hero_image, card_image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        data.title,
        data.description ?? null,
        data.location ?? null,
        data.startsAt,
        data.endsAt ?? null,
        data.allDay ? 1 : 0,
        data.heroImage ?? null,
        data.cardImage ?? null,
      );
    const id = Number(info.lastInsertRowid);
    writeRelations(id, data);
    return id;
  });
  return getEvent(run(input))!;
}

export function updateEvent(id: number, input: EventInput): CalendarEvent | null {
  const conn = db();
  const run = conn.transaction((data: EventInput) => {
    conn
      .prepare(
        `UPDATE events SET
            title = ?, description = ?, location = ?, starts_at = ?, ends_at = ?,
            all_day = ?, hero_image = ?, card_image = ?, updated_at = datetime('now')
          WHERE id = ?`,
      )
      .run(
        data.title,
        data.description ?? null,
        data.location ?? null,
        data.startsAt,
        data.endsAt ?? null,
        data.allDay ? 1 : 0,
        data.heroImage ?? null,
        data.cardImage ?? null,
        id,
      );
    writeRelations(id, data);
  });
  run(input);
  return getEvent(id);
}

export function deleteEvent(id: number): void {
  db().prepare(`DELETE FROM events WHERE id = ?`).run(id);
}

/* ----------------------------- people ----------------------------- */

type PersonRow = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  note: string | null;
  is_admin: number;
  password_hash: string | null;
};

function toPerson(row: PersonRow): Person {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    note: row.note,
    isAdmin: row.is_admin === 1,
    hasAccount: Boolean(row.password_hash),
  };
}

export function listPeople(): Person[] {
  const rows = db()
    .prepare(
      `SELECT id, name, email, phone, note, is_admin, password_hash
         FROM people ORDER BY name COLLATE NOCASE`,
    )
    .all() as PersonRow[];
  return rows.map(toPerson);
}

export function createPerson(input: {
  name: string;
  email?: string | null;
  phone?: string | null;
  note?: string | null;
}): Person {
  const info = db()
    .prepare(`INSERT INTO people (name, email, phone, note) VALUES (?, ?, ?, ?)`)
    .run(input.name, input.email || null, input.phone || null, input.note || null);
  const row = db()
    .prepare(
      `SELECT id, name, email, phone, note, is_admin, password_hash FROM people WHERE id = ?`,
    )
    .get(Number(info.lastInsertRowid)) as PersonRow;
  return toPerson(row);
}

export function findPersonByEmail(email: string):
  | (PersonRow & { password_hash: string | null })
  | undefined {
  return db()
    .prepare(
      `SELECT id, name, email, phone, note, is_admin, password_hash
         FROM people WHERE lower(email) = lower(?)`,
    )
    .get(email) as PersonRow | undefined;
}

export function findPersonById(id: number): PersonRow | undefined {
  return db()
    .prepare(
      `SELECT id, name, email, phone, note, is_admin, password_hash FROM people WHERE id = ?`,
    )
    .get(id) as PersonRow | undefined;
}

/* ------------------------------ todos ------------------------------ */

export function getTodoDoc(personId: number): { content: string; updatedAt: string } {
  const row = db()
    .prepare(`SELECT content, updated_at FROM todo_docs WHERE person_id = ?`)
    .get(personId) as { content: string; updated_at: string } | undefined;
  return row
    ? { content: row.content, updatedAt: row.updated_at }
    : { content: "", updatedAt: "" };
}

export function saveTodoDoc(personId: number, content: string): { updatedAt: string } {
  db()
    .prepare(
      `INSERT INTO todo_docs (person_id, content, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT (person_id) DO UPDATE
         SET content = excluded.content, updated_at = datetime('now')`,
    )
    .run(personId, content);
  return getTodoDoc(personId);
}
