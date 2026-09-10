"use client";

import { useMemo, useState } from "react";
import { Toolbar } from "@/components/schedule/Toolbar";
import { useSchedule } from "@/components/schedule/useSchedule";
import { DayView, MonthView, WeekView, YearView } from "@/components/schedule/views";
import { findConflicts } from "@/lib/conflicts";
import { rangeForView } from "@/lib/dates";
import type { CalendarEvent, Person, SessionUser, ViewMode } from "@/lib/types";
import { AdminHeader } from "./AdminHeader";
import { ConflictReport } from "./ConflictReport";
import { EventEditor } from "./EventEditor";
import { TodoDrawer } from "./TodoDrawer";

export function AdminSchedule({
  user,
  events: initialEvents,
  people: initialPeople,
  initialView,
  initialDate,
  today,
}: {
  user: SessionUser;
  events: CalendarEvent[];
  people: Person[];
  initialView: ViewMode;
  initialDate: string;
  today: string;
}) {
  const [events, setEvents] = useState(initialEvents);
  const [people, setPeople] = useState(initialPeople);
  const [editor, setEditor] = useState<{ event: CalendarEvent | null; date: string } | null>(null);
  const [todoOpen, setTodoOpen] = useState(false);

  const schedule = useSchedule(events, { view: initialView, date: initialDate, today });

  const locations = useMemo(
    () =>
      Array.from(new Set(events.map((e) => e.location).filter((l): l is string => Boolean(l)))).sort(),
    [events],
  );

  // Conflicts are found across the whole calendar, then narrowed to what is
  // currently on screen so the report matches what you are looking at.
  const conflicts = useMemo(() => {
    const range = rangeForView(schedule.view, schedule.anchor);
    return findConflicts(events).filter((c) => c.date >= range.start && c.date <= range.end);
  }, [events, schedule.view, schedule.anchor]);

  function upsert(event: CalendarEvent) {
    setEvents((current) => {
      const next = current.filter((e) => e.id !== event.id);
      next.push(event);
      return next.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    });
    setEditor(null);
  }

  async function createPerson(name: string): Promise<Person | null> {
    const response = await fetch("/api/people", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { person: Person };
    setPeople((current) => [...current, body.person].sort((a, b) => a.name.localeCompare(b.name)));
    return body.person;
  }

  const viewProps = {
    anchor: schedule.anchor,
    today: schedule.today,
    byDate: schedule.byDate,
    onSelect: (event: CalendarEvent) =>
      setEditor({ event, date: event.startsAt.slice(0, 10) }),
    onOpenDay: schedule.onOpenDay,
    showPeople: true,
    onCreate: (date: string) => setEditor({ event: null, date }),
  };

  const visibleCount = useMemo(() => {
    const range = rangeForView(schedule.view, schedule.anchor);
    return schedule.filtered.filter((e) => {
      const date = e.startsAt.slice(0, 10);
      return date >= range.start && date <= range.end;
    }).length;
  }, [schedule.filtered, schedule.view, schedule.anchor]);

  return (
    <div className="min-h-screen">
      <AdminHeader user={user} onOpenTodos={() => setTodoOpen(true)} todoOpen={todoOpen} />

      <main className="mx-auto max-w-7xl space-y-5 px-5 py-6">
        <Toolbar
          view={schedule.view}
          anchor={schedule.anchor}
          onView={schedule.onView}
          onStep={schedule.onStep}
          onToday={schedule.onToday}
          filters={schedule.filters}
          onToggleFilter={schedule.onToggleFilter}
          actions={
            <button
              type="button"
              onClick={() => setEditor({ event: null, date: schedule.anchor })}
              className="small-caps rounded-full bg-gold-500 px-4 py-1.5 text-[11px] font-semibold text-white shadow-vault transition hover:bg-gold-600"
            >
              + New event
            </button>
          }
        />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-soft">
          <span>
            <strong className="font-semibold text-ink">{visibleCount}</strong> event
            {visibleCount === 1 ? "" : "s"} in view
          </span>
          <span className="h-3 w-px bg-gold-200" />
          <span>
            <strong className="font-semibold text-ink">{people.length}</strong> on the roster
          </span>
          <span className="h-3 w-px bg-gold-200" />
          <span>
            <strong className="font-semibold text-ink">{events.length}</strong> events in all
          </span>
        </div>

        <ConflictReport
          conflicts={conflicts}
          onOpenEvent={(id) => {
            const event = events.find((e) => e.id === id);
            if (event) setEditor({ event, date: event.startsAt.slice(0, 10) });
          }}
        />

        {schedule.view === "day" ? <DayView {...viewProps} /> : null}
        {schedule.view === "week" ? <WeekView {...viewProps} /> : null}
        {schedule.view === "month" ? <MonthView {...viewProps} /> : null}
        {schedule.view === "year" ? <YearView {...viewProps} /> : null}
      </main>

      {editor ? (
        <EventEditor
          key={editor.event?.id ?? `new-${editor.date}`}
          event={editor.event}
          defaultDate={editor.date}
          people={people}
          locations={locations}
          onSaved={upsert}
          onDeleted={(id) => {
            setEvents((current) => current.filter((e) => e.id !== id));
            setEditor(null);
          }}
          onClose={() => setEditor(null)}
          onCreatePerson={createPerson}
        />
      ) : null}

      <TodoDrawer open={todoOpen} user={user} onClose={() => setTodoOpen(false)} />
    </div>
  );
}
