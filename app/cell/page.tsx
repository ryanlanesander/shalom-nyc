import type { Metadata } from "next";
import { CalendarUnavailable, UndatedList } from "@/components/CalendarNotes";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { MarianMark } from "@/components/marks";
import { Schedule } from "@/components/schedule/Schedule";
import { loadCellCalendar } from "@/lib/calendars";
import { hasCellAccess } from "@/lib/cell-auth";
import { todayISO } from "@/lib/dates";
import { CELL_TAGS } from "@/lib/types";
import { normalizeDate, normalizeView } from "@/lib/view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cell calendar",
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  password: "That password is not right. Please try again.",
  wait: "Too many tries. Please wait ten minutes and try again.",
};

function PasswordForm({ error }: { error?: string }) {
  return (
    <main className="mx-auto max-w-sm px-5 py-16">
      <div className="rounded-2xl border border-gold-200/80 bg-white/70 p-7 shadow-vault">
        <MarianMark className="mx-auto h-24 w-20" />
        <h1 className="display mt-3 text-center text-[24px] font-medium text-marian-800">
          Cell calendar
        </h1>
        <p className="mt-1 text-center text-[13px] text-ink-soft">
          For members of the cell. Enter the password you were given.
        </p>
        <form className="mt-6 space-y-3" method="post" action="/cell/login">
          <div>
            <label
              className="small-caps block text-[11px] font-semibold text-marian-600"
              htmlFor="password"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              aria-describedby={error ? "password-error" : undefined}
              className="mt-1.5 w-full rounded-lg border border-gold-200 bg-white/80 px-3 py-2 text-[16px] outline-none focus:border-gold-400"
            />
          </div>
          {error ? (
            <p
              id="password-error"
              role="alert"
              className="rounded-lg border border-pomegranate/40 bg-pomegranate/8 px-3 py-2 text-[13px] text-pomegranate"
            >
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            className="small-caps w-full rounded-full bg-marian-600 px-5 py-2.5 text-[12px] font-semibold text-cream shadow-vault transition hover:bg-marian-700"
          >
            Open the calendar
          </button>
        </form>
      </div>
    </main>
  );
}

export default async function CellPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const text = (key: string) => (typeof params[key] === "string" ? params[key] : undefined);

  if (!(await hasCellAccess())) {
    return (
      <div className="min-h-screen">
        <SiteHeader current="cell" />
        <PasswordForm error={ERRORS[text("error") ?? ""]} />
      </div>
    );
  }

  const today = todayISO();
  const calendar = await loadCellCalendar();

  return (
    <div className="min-h-screen">
      <SiteHeader current="cell" />
      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-6 flex items-center gap-3">
          <h1 className="display text-[24px] font-medium text-marian-800">Cell calendar</h1>
          <div className="gilded-rule flex-1" />
          <form method="post" action="/cell/logout">
            <button
              type="submit"
              className="small-caps rounded-full border border-gold-300/80 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-gold-700 transition hover:bg-gold-100"
            >
              Sign out
            </button>
          </form>
        </div>
        {calendar ? (
          <>
            <Schedule
              events={calendar.events}
              tags={CELL_TAGS}
              tagsLabel="Show"
              initialView={normalizeView(text("view"))}
              initialDate={normalizeDate(text("date"), today)}
              today={today}
            />
            <UndatedList items={calendar.undated} today={today} />
          </>
        ) : (
          <CalendarUnavailable />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
