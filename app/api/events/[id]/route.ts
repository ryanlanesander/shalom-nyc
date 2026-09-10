import { NextResponse } from "next/server";
import { failure, requireUser } from "@/lib/api";
import { deleteEvent, getEvent, updateEvent } from "@/lib/db";
import { parseEventInput } from "@/lib/validate";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const event = getEvent(Number((await params).id));
  if (!event) return NextResponse.json({ error: "No such event." }, { status: 404 });
  return NextResponse.json({ event });
}

export async function PATCH(request: Request, { params }: Context) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  const id = Number((await params).id);
  if (!getEvent(id)) return NextResponse.json({ error: "No such event." }, { status: 404 });

  try {
    const input = parseEventInput(await request.json());
    return NextResponse.json({ event: updateEvent(id, input) });
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  const id = Number((await params).id);
  if (!getEvent(id)) return NextResponse.json({ error: "No such event." }, { status: 404 });

  deleteEvent(id);
  return NextResponse.json({ ok: true });
}
