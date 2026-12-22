export const MINISTRIES = [
  { id: "music", label: "Music", accent: "#3d6ea0" },
  { id: "core_team", label: "Core Team", accent: "#b65540" },
  { id: "sh82_cafe", label: "SH82 Cafe", accent: "#a2762a" },
  { id: "prayer_group", label: "Prayer Group", accent: "#4f5e3e" },
] as const;

export type Tag = { readonly id: string; readonly label: string; readonly accent: string };

/** Teams named in the community's Google Sheet, grouped for the filter row. */
export const COMMUNITY_TAGS: readonly Tag[] = [
  { id: "liturgy", label: "Mass & Liturgy", accent: "#3d6ea0" },
  { id: "vocational", label: "Vocational", accent: "#7a4f86" },
  { id: "friends_in_need", label: "Friends in Need", accent: "#b65540" },
  { id: "kerygma", label: "Kerygma", accent: "#a2762a" },
  { id: "shepherdship", label: "Shepherdship", accent: "#4f5e3e" },
  { id: "liss", label: "LISS", accent: "#2f7a78" },
  { id: "apostolic", label: "Apostolic", accent: "#8f3f5b" },
  { id: "life_covenant", label: "Life & Covenant", accent: "#56599b" },
  { id: "mission", label: "Region & Mission", accent: "#6b6257" },
  { id: "holiday", label: "Holidays", accent: "#93702f" },
];

export const CELL_TAGS: readonly Tag[] = [
  { id: "commitment", label: "Commitments", accent: "#3d6ea0" },
  { id: "information", label: "Information", accent: "#a2762a" },
];

const ALL_TAGS: readonly Tag[] = [...MINISTRIES, ...COMMUNITY_TAGS, ...CELL_TAGS];

export type MinistryId = (typeof MINISTRIES)[number]["id"];

export function ministry(id: string) {
  return ALL_TAGS.find((m) => m.id === id) ?? null;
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
  /** Replaces the computed time when present; empty means no time is known. */
  timeLabel?: string;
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
