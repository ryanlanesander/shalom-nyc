import { NextResponse } from "next/server";
import { failure, requireUser } from "@/lib/api";
import { createPerson, listPeople } from "@/lib/db";
import { parsePersonInput } from "@/lib/validate";

export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  return NextResponse.json({ people: listPeople() });
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  try {
    const input = parsePersonInput(await request.json());
    return NextResponse.json({ person: createPerson(input) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && /UNIQUE/.test(error.message)) {
      return NextResponse.json(
        { error: "Someone already uses that email address." },
        { status: 409 },
      );
    }
    return failure(error);
  }
}
