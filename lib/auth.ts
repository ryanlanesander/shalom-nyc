import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db, findPersonByEmail, findPersonById } from "./db";
import type { SessionUser } from "./types";

const COOKIE = "shalom_session";
const SESSION_DAYS = 30;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string | null): boolean {
  if (!stored) return false;
  const [scheme, salt, digest] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !digest) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(digest, "hex");
  if (expected.length !== derived.length) return false;
  return timingSafeEqual(derived, expected);
}

function expiryStamp(): string {
  return new Date(Date.now() + SESSION_DAYS * 86400000)
    .toISOString()
    .replace("T", " ")
    .slice(0, 19);
}

export function signIn(
  email: string,
  password: string,
): { user: SessionUser; token: string } | null {
  const person = findPersonByEmail(email);
  if (!person || !verifyPassword(password, person.password_hash)) return null;

  const token = randomBytes(32).toString("hex");
  db()
    .prepare(`INSERT INTO sessions (token, person_id, expires_at) VALUES (?, ?, ?)`)
    .run(token, person.id, expiryStamp());
  db().prepare(`DELETE FROM sessions WHERE expires_at < datetime('now')`).run();

  return {
    token,
    user: {
      id: person.id,
      name: person.name,
      email: person.email ?? email,
      isAdmin: person.is_admin === 1,
    },
  };
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DAYS * 86400,
  };
}

export const SESSION_COOKIE = COOKIE;

export function userForToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const row = db()
    .prepare(
      `SELECT person_id FROM sessions WHERE token = ? AND expires_at > datetime('now')`,
    )
    .get(token) as { person_id: number } | undefined;
  if (!row) return null;
  const person = findPersonById(row.person_id);
  if (!person) return null;
  return {
    id: person.id,
    name: person.name,
    email: person.email ?? "",
    isAdmin: person.is_admin === 1,
  };
}

export function revokeToken(token: string | undefined) {
  if (!token) return;
  db().prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

/** Current signed-in account, read from the session cookie. */
export async function currentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  return userForToken(jar.get(COOKIE)?.value);
}
