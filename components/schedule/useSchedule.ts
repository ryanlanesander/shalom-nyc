"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { groupByDate, startOfMonth, stepAnchor, todayISO } from "@/lib/dates";
import type { CalendarEvent, ViewMode } from "@/lib/types";

/**
 * View state shared by the public schedule and the admin schedule, so both
 * read and navigate identically. The URL is kept in step for deep links.
 */
export function useSchedule(
  events: CalendarEvent[],
  initial: { view: ViewMode; date: string; today: string },
) {
  const [view, setView] = useState<ViewMode>(initial.view);
  const [anchor, setAnchor] = useState<string>(initial.date);
  const [filters, setFilters] = useState<string[]>([]);
  const [today, setToday] = useState<string>(initial.today);

  // The server rendered "today" in New York; re-check it in the browser so a
  // tab left open overnight does not keep highlighting yesterday.
  useEffect(() => {
    const tick = () => setToday(todayISO());
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("view", view);
    url.searchParams.set("date", anchor);
    window.history.replaceState(null, "", url);
  }, [view, anchor]);

  const filtered = useMemo(() => {
    if (filters.length === 0) return events;
    return events.filter((event) => event.ministries.some((m) => filters.includes(m)));
  }, [events, filters]);

  const byDate = useMemo(() => groupByDate(filtered), [filtered]);

  const onStep = useCallback(
    (direction: -1 | 1) => setAnchor((current) => stepAnchor(view, current, direction)),
    [view],
  );

  const onToday = useCallback(() => setAnchor(todayISO()), []);

  const onView = useCallback((next: ViewMode) => {
    setView(next);
    setAnchor((current) => (next === "month" ? startOfMonth(current) : current));
  }, []);

  const onOpenDay = useCallback((date: string) => {
    setAnchor(date);
    setView("day");
  }, []);

  const onToggleFilter = useCallback((id: string) => {
    if (id === "__clear__") {
      setFilters([]);
      return;
    }
    setFilters((current) =>
      current.includes(id) ? current.filter((f) => f !== id) : [...current, id],
    );
  }, []);

  return {
    view,
    anchor,
    today,
    filters,
    filtered,
    byDate,
    setAnchor,
    onStep,
    onToday,
    onView,
    onOpenDay,
    onToggleFilter,
  };
}
