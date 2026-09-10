"use client";

import { useState } from "react";
import type { CalendarEvent, ViewMode } from "@/lib/types";
import { DayView, MonthView, WeekView, YearView } from "./views";
import { EventDetail } from "./EventDetail";
import { Toolbar } from "./Toolbar";
import { useSchedule } from "./useSchedule";

export function Schedule({
  events,
  initialView,
  initialDate,
  today,
}: {
  events: CalendarEvent[];
  initialView: ViewMode;
  initialDate: string;
  today: string;
}) {
  const schedule = useSchedule(events, { view: initialView, date: initialDate, today });
  const [selected, setSelected] = useState<CalendarEvent | null>(null);

  const viewProps = {
    anchor: schedule.anchor,
    today: schedule.today,
    byDate: schedule.byDate,
    onSelect: setSelected,
    onOpenDay: schedule.onOpenDay,
  };

  return (
    <div className="space-y-5">
      <Toolbar
        view={schedule.view}
        anchor={schedule.anchor}
        onView={schedule.onView}
        onStep={schedule.onStep}
        onToday={schedule.onToday}
        filters={schedule.filters}
        onToggleFilter={schedule.onToggleFilter}
      />

      {schedule.view === "day" ? <DayView {...viewProps} /> : null}
      {schedule.view === "week" ? <WeekView {...viewProps} /> : null}
      {schedule.view === "month" ? <MonthView {...viewProps} /> : null}
      {schedule.view === "year" ? <YearView {...viewProps} /> : null}

      <EventDetail event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
