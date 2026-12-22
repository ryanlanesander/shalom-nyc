import { NextResponse } from "next/server";
import {
  CELL_COOKIE,
  cellCookieOptions,
  createCellToken,
  isCellPassword,
} from "@/lib/cell-auth";

const WINDOW_MS = 10 * 60_000;
const MAX_FAILURES = 10;

// Per server instance, so a brake on guessing rather than a hard limit.
const failures = new Map<string, { count: number; since: number }>();

function recentFailures(ip: string): number {
  const entry = failures.get(ip);
  if (!entry) return 0;
  if (Date.now() - entry.since < WINDOW_MS) return entry.count;
  failures.delete(ip);
  return 0;
}

function back(query = "") {
  // Relative, so it is right behind any proxy or domain.
  return new NextResponse(null, { status: 303, headers: { Location: `/cell${query}` } });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const count = recentFailures(ip);
  if (count >= MAX_FAILURES) return back("?error=wait");

  const form = await request.formData().catch(() => null);
  const password = form?.get("password");
  if (typeof password !== "string" || !isCellPassword(password.trim())) {
    if (failures.size > 5000) failures.clear();
    failures.set(ip, { count: count + 1, since: failures.get(ip)?.since ?? Date.now() });
    return back("?error=password");
  }

  failures.delete(ip);
  const response = back();
  response.cookies.set(CELL_COOKIE, createCellToken(), cellCookieOptions());
  return response;
}
