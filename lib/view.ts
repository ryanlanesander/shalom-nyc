import type { ViewMode } from "./types";

const VALID: ViewMode[] = ["day", "week", "month", "year"];

export function normalizeView(value: string | undefined | null): ViewMode {
  return VALID.includes(value as ViewMode) ? (value as ViewMode) : "week";
}

export function normalizeDate(value: string | undefined | null, fallback: string): string {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback;
}
