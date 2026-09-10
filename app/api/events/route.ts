import { NextResponse } from "next/server";
import { failure, requireUser } from "@/lib/api";
import { createEvent, listAllEvents, listEvents } from "@/lib/db";
import { parseEventInput } from "@/lib/validate";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const start = url.searchParams.get("start");
  const end = url.searchParams.get("end");
  const events = start && end ? listEvents(start, end) : listAllEvents();
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  try {
    const input = parseEventInput(await request.json());
    return NextResponse.json({ event: createEvent(input) }, { status: 201 });
  } catch (error) {
    return failure(error);
  }
}
