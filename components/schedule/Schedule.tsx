"use client";

import { useState } from "react";
import type { CalendarEvent, Tag, ViewMode } from "@/lib/types";
import { DayView, MonthView, WeekView, YearView } from "./views";
import { EventDetail } from "./EventDetail";
import { Toolbar } from "./Toolbar";
import { useSchedule } from "./useSchedule";

export function Schedule({
  events,
  initialView,
  initialDate,
  today,
  tags,
  tagsLabel,
}: {
  events: CalendarEvent[];
  initialView: ViewMode;
  initialDate: string;
  today: string;
  tags?: readonly Tag[];
  tagsLabel?: string;
}) {
  const schedule = useSchedule(events, { view: initialView, date: initialDate, today });
  const [selected, setSelected] = useState<CalendarEvent | null>(null);

  const viewProps = {
    anchor: schedule.anchor,
    today: schedule.today,
    byDate: schedule.byDate,
    onSelect: setSelected,
    onOpenDay: schedule.onOpenDay,
    tags,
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
        tags={tags}
        tagsLabel={tagsLabel}
      />

      {schedule.view === "day" ? <DayView {...viewProps} /> : null}
      {schedule.view === "week" ? <WeekView {...viewProps} /> : null}
      {schedule.view === "month" ? <MonthView {...viewProps} /> : null}
      {schedule.view === "year" ? <YearView {...viewProps} /> : null}

      <EventDetail event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
