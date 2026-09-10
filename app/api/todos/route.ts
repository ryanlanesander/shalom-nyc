import { NextResponse } from "next/server";
import { failure, requireUser } from "@/lib/api";
import { getTodoDoc, saveTodoDoc } from "@/lib/db";

export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  return NextResponse.json(getTodoDoc(auth.user.id));
}

export async function PUT(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  try {
    const body = (await request.json()) as { content?: unknown };
    const content = typeof body.content === "string" ? body.content.slice(0, 100_000) : "";
    return NextResponse.json(saveTodoDoc(auth.user.id, content));
  } catch (error) {
    return failure(error);
  }
}
