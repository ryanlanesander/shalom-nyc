import "server-only";
import { parseCellCalendar, parseCommunityCalendar, type ParsedCalendar } from "./sheets";

/** How long a change in Google Sheets can take to appear on the site. */
const REFRESH_SECONDS = 300;

async function load(
  name: string,
  url: string | undefined,
  parse: (csv: string) => ParsedCalendar,
): Promise<ParsedCalendar | null> {
  try {
    if (!url) throw new Error("its CSV address is not configured");
    const response = await fetch(url, {
      next: { revalidate: REFRESH_SECONDS },
      signal: AbortSignal.timeout(10_000),
    });
    // A sheet that stops being link-readable answers with a sign-in page.
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !type.includes("csv")) {
      throw new Error(`the sheet answered ${response.status} ${type}`);
    }
    const calendar = parse(await response.text());
    if (calendar.events.length === 0) throw new Error("no dated rows were found");
    return calendar;
  } catch (error) {
    console.error(`Could not load the ${name} calendar:`, error);
    return null;
  }
}

/** When set, Google Sheets is the calendar and the built-in admin mode is off. */
export function usesSheets(): boolean {
  return Boolean(process.env.COMMUNITY_SHEET_CSV_URL);
}

export function loadCommunityCalendar() {
  return load("community", process.env.COMMUNITY_SHEET_CSV_URL, parseCommunityCalendar);
}

/** Call only after `hasCellAccess()` has said yes. */
export function loadCellCalendar() {
  return load("cell", process.env.CELL_SHEET_CSV_URL, parseCellCalendar);
}
