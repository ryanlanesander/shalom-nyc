import { CalendarUnavailable, UndatedList } from "@/components/CalendarNotes";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { MarianMark, RayBurst, Sprig } from "@/components/marks";
import { Schedule } from "@/components/schedule/Schedule";
import { normalizeDate, normalizeView } from "@/lib/view";
import { loadCommunityCalendar, usesSheets } from "@/lib/calendars";
import { todayISO } from "@/lib/dates";
import { COMMUNITY_TAGS, MINISTRIES } from "@/lib/types";
import { tint } from "@/lib/color";

export const dynamic = "force-dynamic";

const MINISTRY_BLURBS: Record<string, string> = {
  music: "Psalms, praise and the sung Mass — rehearsals and ministry at the liturgy.",
  core_team: "The servants who carry the community week to week, and their formation.",
  sh82_cafe: "Coffee, conversation and welcome on 82nd Street after the evening gathering.",
  prayer_group: "Adoration, intercession and the rosary — the quiet engine of everything else.",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sheets = usesSheets();
  const calendar = sheets
    ? await loadCommunityCalendar()
    : { events: (await import("@/lib/db")).listAllEvents(), undated: [] };
  const today = todayISO();

  const view = normalizeView(typeof params.view === "string" ? params.view : undefined);
  const date = normalizeDate(typeof params.date === "string" ? params.date : undefined, today);

  return (
    <div className="min-h-screen">
      <SiteHeader current="schedule" />

      <section className="apse-wash relative overflow-hidden border-b border-gold-200/80">
        <RayBurst className="pointer-events-none absolute -top-6 left-1/2 h-[520px] w-[1100px] -translate-x-1/2 opacity-70" />
        <div className="relative mx-auto max-w-3xl px-5 pt-12 pb-14 text-center sm:pt-16 sm:pb-20">
          <MarianMark className="mx-auto h-32 w-[107px] sm:h-40 sm:w-[133px]" />
          <p className="small-caps mt-4 text-[12px] font-semibold text-marian-500">
            Shalom Catholic Community · New York City
          </p>
          <h1 className="display mt-2 text-[42px] leading-[1.05] font-light text-marian-800 sm:text-[58px]">
            Under her mantle,
            <br />
            <span className="text-gold-600">a common life.</span>
          </h1>
          <p className="script mt-5 text-[19px] text-marian-600">
            Suscepit Israel puerum suum, sicut locutus est ad patres nostros
          </p>
          <p className="mt-1 text-[12px] text-ink-soft">
            “He has helped his servant Israel, as he promised our fathers.” — Luke 1:54–55
          </p>

          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-ink-soft">
            {sheets
              ? "Masses, prayer, retreats, outreach and celebrations: everything the community is doing, kept on one calendar."
              : "Everything the community is doing — Mass and music, the core team, the café on 82nd Street, and the prayer group — kept on one calendar, so nobody has to ask twice."}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#schedule"
              className="small-caps rounded-full bg-marian-600 px-5 py-2.5 text-[12px] font-semibold text-cream shadow-vault transition hover:bg-marian-700"
            >
              See the schedule
            </a>
            {sheets ? null : (
              <a
                href="#community"
                className="small-caps rounded-full border border-gold-300 bg-white/70 px-5 py-2.5 text-[12px] font-semibold text-gold-700 transition hover:bg-white"
              >
                Our ministries
              </a>
            )}
          </div>
        </div>
      </section>

      <main id="schedule" className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <div className="mb-6 flex items-center gap-3">
          <Sprig className="h-4 w-12 opacity-70" />
          <h2 className="display text-[24px] font-medium text-marian-800">The Calendar</h2>
          <div className="gilded-rule flex-1" />
        </div>

        {calendar ? (
          <>
            <Schedule
              events={calendar.events}
              tags={sheets ? COMMUNITY_TAGS : undefined}
              tagsLabel={sheets ? "Teams" : undefined}
              initialView={view}
              initialDate={date}
              today={today}
            />
            <UndatedList items={calendar.undated} today={today} />
          </>
        ) : (
          <CalendarUnavailable />
        )}
      </main>

      {sheets ? null : (
        <section id="community" className="border-t border-gold-200/70 bg-vellum/50">
          <div className="mx-auto max-w-6xl px-5 py-12">
            <h2 className="display text-[24px] font-medium text-marian-800">Our ministries</h2>
            <p className="mt-1 max-w-2xl text-[14px] text-ink-soft">
              Four works, one community. Every event on the calendar belongs to one of them.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {MINISTRIES.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border bg-white/70 p-5 shadow-vault"
                  style={{ borderColor: tint(m.accent, 0.28) }}
                >
                  <span
                    className="mb-3 block h-1 w-10 rounded-full"
                    style={{ backgroundColor: m.accent }}
                  />
                  <h3 className="display text-[19px] font-medium" style={{ color: m.accent }}>
                    {m.label}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                    {MINISTRY_BLURBS[m.id]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  );
}
