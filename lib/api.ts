import { NextResponse } from "next/server";
import { currentUser } from "./auth";
import { ValidationError } from "./validate";
import type { SessionUser } from "./types";

export async function requireUser(): Promise<
  { user: SessionUser } | { response: NextResponse }
> {
  const user = await currentUser();
  if (!user) {
    return {
      response: NextResponse.json({ error: "Please sign in first." }, { status: 401 }),
    };
  }
  return { user };
}

export function failure(error: unknown): NextResponse {
  if (error instanceof ValidationError) {
    return NextResponse.json({ error: error.message }, { status: 422 });
  }
  console.error(error);
  return NextResponse.json({ error: "Something went wrong on our end." }, { status: 500 });
}
