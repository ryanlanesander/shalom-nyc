export const MINISTRIES = [
  { id: "music", label: "Music", accent: "#3d6ea0" },
  { id: "core_team", label: "Core Team", accent: "#b65540" },
  { id: "sh82_cafe", label: "SH82 Cafe", accent: "#a2762a" },
  { id: "prayer_group", label: "Prayer Group", accent: "#4f5e3e" },
] as const;

export type MinistryId = (typeof MINISTRIES)[number]["id"];

export function ministry(id: string) {
  return MINISTRIES.find((m) => m.id === id) ?? null;
}

export function ministryLabel(id: string) {
  return ministry(id)?.label ?? id;
}

export type Person = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  note: string | null;
  isAdmin: boolean;
  hasAccount: boolean;
};

export type EventPerson = {
  personId: number;
  name: string;
  role: string | null;
};

/**
 * Times are naive New York wall-clock strings: "YYYY-MM-DDTHH:mm".
 * The parish lives in one time zone, so storing wall clock keeps the
 * calendar grid, sorting and overlap maths honest and free of drift.
 */
export type CalendarEvent = {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  heroImage: string | null;
  cardImage: string | null;
  ministries: string[];
  people: EventPerson[];
  updatedAt: string;
};

export type EventInput = {
  title: string;
  description?: string | null;
  location?: string | null;
  startsAt: string;
  endsAt?: string | null;
  allDay?: boolean;
  heroImage?: string | null;
  cardImage?: string | null;
  ministries?: string[];
  people?: { personId: number; role?: string | null }[];
};

export type ViewMode = "day" | "week" | "month" | "year";

export type ConflictKind = "person" | "location" | "ministry" | "time";

export type Conflict = {
  id: string;
  kind: ConflictKind;
  severity: "high" | "medium" | "low";
  summary: string;
  detail: string;
  date: string;
  eventIds: number[];
};

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
};
