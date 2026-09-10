/**
 * Fills a fresh database with the parish roster, a term's worth of schedule,
 * and two accounts to sign in with. Safe to re-run: it starts from scratch.
 *
 *   npm run seed
 *   ADMIN_PASSWORD=... npm run seed
 */
import Database from "better-sqlite3";
import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { SCHEMA } from "../lib/schema.mjs";

const DB_PATH = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "shalom.db");
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "office@shalomccnyc.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "tau-and-mantle";
const SECOND_EMAIL = "beatriz@shalomccnyc.com";
const SECOND_PASSWORD = process.env.SECOND_PASSWORD ?? "magnificat";

/** Same format as hashPassword() in lib/auth.ts. */
function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const at = (date, time) => `${date}T${time}`;

/** Every `weekday` (0=Sun) between two dates, inclusive. */
function weekdaysBetween(startISO, endISO, weekday) {
  const dates = [];
  const cursor = new Date(`${startISO}T00:00:00Z`);
  const end = new Date(`${endISO}T00:00:00Z`);
  while (cursor.getUTCDay() !== weekday) cursor.setUTCDate(cursor.getUTCDate() + 1);
  while (cursor <= end) {
    dates.push(iso(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 7);
  }
  return dates;
}

/** The nth given weekday of each month in the range. */
function nthWeekdayOfMonths(startISO, endISO, weekday, nth) {
  const dates = [];
  const [sy, sm] = startISO.split("-").map(Number);
  const [ey, em] = endISO.split("-").map(Number);
  for (let y = sy, m = sm; y < ey || (y === ey && m <= em); m === 12 ? ((y += 1), (m = 1)) : (m += 1)) {
    const cursor = new Date(Date.UTC(y, m - 1, 1));
    while (cursor.getUTCDay() !== weekday) cursor.setUTCDate(cursor.getUTCDate() + 1);
    cursor.setUTCDate(cursor.getUTCDate() + (nth - 1) * 7);
    if (cursor.getUTCMonth() === m - 1) dates.push(iso(cursor));
  }
  return dates;
}

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
fs.rmSync(DB_PATH, { force: true });
fs.rmSync(`${DB_PATH}-wal`, { force: true });
fs.rmSync(`${DB_PATH}-shm`, { force: true });

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(SCHEMA);

/* ------------------------------ the roster ------------------------------ */

const roster = [
  { name: "Parish Office", email: ADMIN_EMAIL, note: "Calendar keeper", admin: 1, password: ADMIN_PASSWORD },
  { name: "Beatriz Lima", email: SECOND_EMAIL, note: "Core team coordinator", admin: 1, password: SECOND_PASSWORD },
  { name: "Fr. Rafael Ortiz", email: "frrafael@shalomccnyc.com", note: "Chaplain" },
  { name: "Danny Alves", email: "danny@shalomccnyc.com", note: "Music" },
  { name: "Grace Okafor", email: "grace@shalomccnyc.com", note: "Music · cantor" },
  { name: "Tommy Nguyen", email: "tommy@shalomccnyc.com", note: "Cafe" },
  { name: "Ana Paula Reis", email: "anapaula@shalomccnyc.com", note: "Prayer group" },
  { name: "Marcos Ferreira", email: "marcos@shalomccnyc.com", note: "Core team" },
  { name: "Sr. Mariana Costa", email: "srmariana@shalomccnyc.com", note: "Formation" },
  { name: "Julia Barros", email: "julia@shalomccnyc.com", note: "Hospitality" },
];

const insertPerson = db.prepare(
  `INSERT INTO people (name, email, note, is_admin, password_hash) VALUES (?, ?, ?, ?, ?)`,
);
const people = {};
for (const person of roster) {
  const info = insertPerson.run(
    person.name,
    person.email,
    person.note ?? null,
    person.admin ?? 0,
    person.password ? hashPassword(person.password) : null,
  );
  people[person.name] = Number(info.lastInsertRowid);
}

db.prepare(`INSERT INTO todo_docs (person_id, content) VALUES (?, ?)`).run(
  people["Parish Office"],
  `# This week

- [x] Publish the September calendar
- [ ] Confirm cantors through Advent
- [ ] Ask **Tommy** about the café rota
- [ ] Print the retreat sign-up sheets

## Before Advent

- [ ] Book the hall for the mission nights
- [ ] Order candles — [supplier](https://example.com)
- [ ] Sit down with the core team about the new year
`,
);

/* ------------------------------ the schedule ---------------------------- */

const insertEvent = db.prepare(
  `INSERT INTO events (title, description, location, starts_at, ends_at, all_day, hero_image, card_image)
   VALUES (@title, @description, @location, @startsAt, @endsAt, @allDay, @heroImage, @cardImage)`,
);
const insertMinistry = db.prepare(
  `INSERT OR IGNORE INTO event_ministries (event_id, ministry) VALUES (?, ?)`,
);
const insertPersonLink = db.prepare(
  `INSERT OR REPLACE INTO event_people (event_id, person_id, role) VALUES (?, ?, ?)`,
);

function addEvent(event) {
  const id = Number(
    insertEvent.run({
      title: event.title,
      description: event.description ?? null,
      location: event.location ?? null,
      startsAt: event.startsAt,
      endsAt: event.endsAt ?? null,
      allDay: event.allDay ? 1 : 0,
      heroImage: event.heroImage ?? null,
      cardImage: event.cardImage ?? null,
    }).lastInsertRowid,
  );
  for (const ministry of event.ministries ?? []) insertMinistry.run(id, ministry);
  for (const [name, role] of Object.entries(event.people ?? {})) {
    if (people[name]) insertPersonLink.run(id, people[name], role || null);
  }
  return id;
}

const TERM_START = "2026-09-01";
const TERM_END = "2027-01-31";

for (const date of weekdaysBetween(TERM_START, TERM_END, 0)) {
  addEvent({
    title: "Sunday Gathering & Mass",
    description:
      "Praise, the Word, and the Eucharist together, followed by coffee in the hall. Everyone is welcome — bring a friend.",
    location: "Sacred Heart Church, 82nd St",
    startsAt: at(date, "18:30"),
    endsAt: at(date, "20:30"),
    ministries: ["music", "core_team"],
    people: {
      "Fr. Rafael Ortiz": "celebrant",
      "Danny Alves": "music lead",
      "Grace Okafor": "cantor",
      "Beatriz Lima": "welcome",
    },
  });
}

for (const date of weekdaysBetween(TERM_START, TERM_END, 3)) {
  addEvent({
    title: "Prayer Group — Adoration & Rosary",
    description: "An hour of quiet before the Blessed Sacrament, the rosary, and intercession.",
    location: "Lady Chapel",
    startsAt: at(date, "19:00"),
    endsAt: at(date, "20:15"),
    ministries: ["prayer_group"],
    people: { "Ana Paula Reis": "leads", "Sr. Mariana Costa": "" },
  });
}

for (const date of weekdaysBetween(TERM_START, TERM_END, 5)) {
  addEvent({
    title: "SH82 Cafe",
    description:
      "Coffee, cake and conversation on 82nd Street. Live music on the last Friday of the month.",
    location: "SH82 Cafe",
    startsAt: at(date, "19:30"),
    endsAt: at(date, "22:30"),
    ministries: ["sh82_cafe"],
    people: { "Tommy Nguyen": "on the bar", "Julia Barros": "hospitality" },
  });
}

for (const date of weekdaysBetween(TERM_START, TERM_END, 6)) {
  addEvent({
    title: "Music Rehearsal",
    description: "Running through Sunday's set and learning one new song.",
    location: "Parish Hall",
    startsAt: at(date, "10:00"),
    endsAt: at(date, "12:00"),
    ministries: ["music"],
    people: { "Danny Alves": "leads", "Grace Okafor": "" },
  });
}

for (const date of nthWeekdayOfMonths(TERM_START, TERM_END, 2, 1)) {
  addEvent({
    title: "Core Team Meeting",
    description: "Looking back at the month, looking ahead to the next. Agenda circulated on Sunday.",
    location: "Parish Hall",
    startsAt: at(date, "19:00"),
    endsAt: at(date, "20:30"),
    ministries: ["core_team"],
    people: {
      "Beatriz Lima": "chairs",
      "Marcos Ferreira": "",
      "Fr. Rafael Ortiz": "",
      "Sr. Mariana Costa": "",
    },
  });
}

/* One-off events, including two that clash on purpose so the conflict
   report has something to say the first time you open Admin mode. */

addEvent({
  title: "Café Volunteer Training",
  description:
    "Barista basics, safeguarding refresher and the new rota. Please come even if you have served before.",
  location: "Parish Hall",
  startsAt: "2026-09-12T11:00",
  endsAt: "2026-09-12T13:00",
  ministries: ["sh82_cafe"],
  people: { "Tommy Nguyen": "leads", "Grace Okafor": "" },
});

addEvent({
  title: "Community Retreat — “Under Her Mantle”",
  description:
    "A weekend away at the Franciscan house in Garrison. Talks, confession, adoration and a lot of singing. Sign up with the core team.",
  location: "Graymoor, Garrison NY",
  startsAt: "2026-10-17T00:00",
  allDay: true,
  ministries: ["core_team", "prayer_group"],
  people: {
    "Fr. Rafael Ortiz": "preaches",
    "Beatriz Lima": "organises",
    "Sr. Mariana Costa": "",
    "Danny Alves": "music",
  },
});

addEvent({
  title: "Retreat — Day Two",
  startsAt: "2026-10-18T00:00",
  allDay: true,
  description: "Morning prayer, the final talk, and Mass before the coach home.",
  location: "Graymoor, Garrison NY",
  ministries: ["core_team", "prayer_group"],
  people: { "Fr. Rafael Ortiz": "", "Beatriz Lima": "" },
});

addEvent({
  title: "Advent Mission — Night One",
  description: "Three evenings of preaching and confession to begin Advent well.",
  location: "Sacred Heart Church, 82nd St",
  startsAt: "2026-12-01T19:00",
  endsAt: "2026-12-01T20:30",
  ministries: ["core_team", "prayer_group", "music"],
  people: { "Fr. Rafael Ortiz": "preaches", "Danny Alves": "music" },
});

addEvent({
  title: "Christmas Vigil Mass",
  description: "Carols from 10.30pm, Mass at 11pm. The choir meets at 9.45pm in the hall.",
  location: "Sacred Heart Church, 82nd St",
  startsAt: "2026-12-24T22:30",
  endsAt: "2026-12-25T00:30",
  ministries: ["music", "core_team"],
  people: { "Fr. Rafael Ortiz": "celebrant", "Danny Alves": "", "Grace Okafor": "cantor" },
});

addEvent({
  title: "New Year Thanksgiving & Supper",
  description: "Mass of thanksgiving followed by a shared table in the hall. Bring a dish.",
  location: "Parish Hall",
  startsAt: "2027-01-01T18:00",
  endsAt: "2027-01-01T21:00",
  ministries: ["core_team", "sh82_cafe"],
  people: { "Beatriz Lima": "", "Julia Barros": "", "Tommy Nguyen": "" },
});

const counts = db.prepare(`SELECT COUNT(*) AS n FROM events`).get();
console.log(`Seeded ${counts.n} events and ${roster.length} people into ${DB_PATH}`);
console.log(`\nSign in at /admin with:`);
console.log(`  ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
console.log(`  ${SECOND_EMAIL} / ${SECOND_PASSWORD}\n`);
