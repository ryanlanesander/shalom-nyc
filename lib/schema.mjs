/**
 * The single definition of the database, shared by the running app
 * (lib/db.ts) and the seed script (scripts/seed.mjs).
 */
export const SCHEMA = `
    CREATE TABLE IF NOT EXISTS people (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      phone TEXT,
      note TEXT,
      is_admin INTEGER NOT NULL DEFAULT 0,
      password_hash TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      location TEXT,
      starts_at TEXT NOT NULL,
      ends_at TEXT,
      all_day INTEGER NOT NULL DEFAULT 0,
      hero_image TEXT,
      card_image TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_events_starts_at ON events (starts_at);

    CREATE TABLE IF NOT EXISTS event_ministries (
      event_id INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
      ministry TEXT NOT NULL,
      PRIMARY KEY (event_id, ministry)
    );

    CREATE TABLE IF NOT EXISTS event_people (
      event_id INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
      person_id INTEGER NOT NULL REFERENCES people (id) ON DELETE CASCADE,
      role TEXT,
      PRIMARY KEY (event_id, person_id)
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      person_id INTEGER NOT NULL REFERENCES people (id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS todo_docs (
      person_id INTEGER PRIMARY KEY REFERENCES people (id) ON DELETE CASCADE,
      content TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `;
