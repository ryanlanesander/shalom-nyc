import type { UndatedEvent } from "@/lib/sheets";

export function CalendarUnavailable() {
  return (
    <p className="rounded-xl border border-dashed border-gold-200 bg-vellum/50 px-6 py-10 text-center text-[15px] text-ink-soft">
      The calendar can’t be loaded right now. Please try again in a few minutes.
    </p>
  );
}

/** Planned events the sheet still marks "TBD", from this month on. */
export function UndatedList({ items, today }: { items: UndatedEvent[]; today: string }) {
  const upcoming = items.filter((item) => item.month >= today.slice(0, 7));
  if (upcoming.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="small-caps text-[12px] font-semibold text-marian-600">
        Dates to be announced
      </h2>
      <ul className="mt-2 space-y-1 text-[14px] text-ink-soft">
        {upcoming.map((item) => (
          <li key={`${item.month} ${item.title}`}>
            {item.title} (planned for{" "}
            {new Date(`${item.month}-01T00:00Z`).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
            )
          </li>
        ))}
      </ul>
    </section>
  );
}
