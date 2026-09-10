import { NextResponse } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions, signIn } from "@/lib/auth";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: string;
    password?: string;
  } | null;

  const email = body?.email?.trim() ?? "";
  const password = body?.password ?? "";
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are both required." }, { status: 422 });
  }

  const result = signIn(email, password);
  if (!result) {
    return NextResponse.json({ error: "That email and password do not match." }, { status: 401 });
  }

  const response = NextResponse.json({ user: result.user });
  response.cookies.set(SESSION_COOKIE, result.token, sessionCookieOptions());
  return response;
}
