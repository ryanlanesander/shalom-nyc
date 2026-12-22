import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const CELL_COOKIE = "shalom_cell";
const ACCESS_DAYS = 60;

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Null when the site is not configured, in which case nobody gets in. */
function config() {
  const password = process.env.CELL_PASSWORD;
  const secret = process.env.CELL_SESSION_SECRET;
  return password && secret ? { password, secret } : null;
}

// The password is part of what is signed, so changing it signs everyone out.
function sign(expires: string, { password, secret }: { password: string; secret: string }) {
  return createHmac("sha256", secret).update(`${expires}\n${password}`).digest("hex");
}

export function isCellPassword(attempt: string): boolean {
  const settings = config();
  return settings !== null && timingSafeEqual(digest(attempt), digest(settings.password));
}

export function createCellToken(): string {
  const settings = config();
  if (!settings) throw new Error("The cell calendar is not configured.");
  const expires = String(Date.now() + ACCESS_DAYS * 86400000);
  return `${expires}.${sign(expires, settings)}`;
}

export function isCellToken(token: string | undefined): boolean {
  const settings = config();
  const [expires, signature] = token?.split(".") ?? [];
  if (!settings || !expires || !signature) return false;
  if (!timingSafeEqual(digest(signature), digest(sign(expires, settings)))) return false;
  return Number(expires) > Date.now();
}

export async function hasCellAccess(): Promise<boolean> {
  return isCellToken((await cookies()).get(CELL_COOKIE)?.value);
}

export function cellCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/cell",
    maxAge: ACCESS_DAYS * 86400,
  };
}
