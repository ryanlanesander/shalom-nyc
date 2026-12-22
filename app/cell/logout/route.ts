import { NextResponse } from "next/server";
import { CELL_COOKIE, cellCookieOptions } from "@/lib/cell-auth";

export async function POST() {
  const response = new NextResponse(null, { status: 303, headers: { Location: "/cell" } });
  response.cookies.set(CELL_COOKIE, "", { ...cellCookieOptions(), maxAge: 0 });
  return response;
}
