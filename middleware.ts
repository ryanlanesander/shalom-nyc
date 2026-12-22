import { NextResponse } from "next/server";

/**
 * With Google Sheets as the calendar there is nothing for admin mode to edit
 * and no database behind it, so its pages and API answer as if absent.
 */
export function middleware() {
  if (!process.env.COMMUNITY_SHEET_CSV_URL) return NextResponse.next();
  return new NextResponse("Not found", { status: 404 });
}

export const config = { matcher: ["/admin/:path*", "/api/:path*"] };
