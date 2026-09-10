"use client";

import { useState } from "react";
import { CloseButton, Modal } from "@/components/Modal";
import { formatDateMedium } from "@/lib/dates";
import type { CalendarEvent, EventPerson, Person } from "@/lib/types";
import { MINISTRIES } from "@/lib/types";
import { tint } from "@/lib/color";
import { ImageField } from "./ImageField";
import { PeoplePicker } from "./PeoplePicker";

const FIELD =
  "w-full rounded-lg border border-gold-200 bg-white/80 px-3 py-2 text-[14px] outline-none transition focus:border-gold-400";
const LABEL = "small-caps block text-[11px] font-semibold text-marian-600";

export function EventEditor({
  event,
  defaultDate,
  people,
  locations,
  onSaved,
  onDeleted,
  onClose,
  onCreatePerson,
}: {
  event: CalendarEvent | null;
  defaultDate: string;
  people: Person[];
  locations: string[];
  onSaved: (event: CalendarEvent) => void;
  onDeleted: (id: number) => void;
  onClose: () => void;
  onCreatePerson: (name: string) => Promise<Person | null>;
}) {
  const [title, setTitle] = useState(event?.title ?? "");
  const [date, setDate] = useState(event ? event.startsAt.slice(0, 10) : defaultDate);
  const [allDay, setAllDay] = useState(event?.allDay ?? false);
  const [startTime, setStartTime] = useState(event ? event.startsAt.slice(11, 16) : "19:00");
  const [endTime, setEndTime] = useState(event?.endsAt ? event.endsAt.slice(11, 16) : "");
  const [location, setLocation] = useState(event?.location ?? "");
  const [description, setDescription] = useState(event?.description ?? "");
  const [ministries, setMinistries] = useState<string[]>(event?.ministries ?? []);
  const [selectedPeople, setSelectedPeople] = useState<EventPerson[]>(event?.people ?? []);
  const [heroImage, setHeroImage] = useState(event?.heroImage ?? "");
  const [cardImage, setCardImage] = useState(event?.cardImage ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function save() {
    setSaving(true);
    setError(null);
    const payload = {
      title,
      description,
      location,
      allDay,
      startsAt: allDay ? `${date}T00:00` : `${date}T${startTime || "00:00"}`,
      endsAt: allDay || !endTime ? null : `${date}T${endTime}`,
      heroImage,
      cardImage,
      ministries,
      people: selectedPeople.map((p) => ({ personId: p.personId, role: p.role })),
    };

    try {
      const response = await fetch(event ? `/api/events/${event.id}` : "/api/events", {
        method: event ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not save this event.");
      onSaved(body.event as CalendarEvent);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this event.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!event) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/events/${event.id}`, { method: "DELETE" });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Could not delete this event.");
      }
      onDeleted(event.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete this event.");
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} labelledBy="event-editor-title" wide>
      <div className="relative">
        <CloseButton onClose={onClose} />

        <div className="apse-wash border-b border-gold-200 px-6 py-4 sm:px-8">
          <p className="small-caps text-[11px] font-semibold text-gold-600">
            {event ? "Editing" : "New event"} · {formatDateMedium(date)}
          </p>
          <h2
            id="event-editor-title"
            className="display mt-0.5 text-[24px] font-medium text-marian-800"
          >
            {title || (event ? event.title : "Untitled event")}
          </h2>
        </div>

        <form
          className="thin-scroll max-h-[62vh] space-y-5 overflow-y-auto px-6 py-5 sm:px-8"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <div>
            <label className={LABEL} htmlFor="event-title">
              Title
            </label>
            <input
              id="event-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Sunday Mass, Core Team meeting, Café shift…"
              className={`${FIELD} mt-1.5 display text-[16px]`}
              autoFocus
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr_1fr]">
            <div>
              <label className={LABEL} htmlFor="event-date">
                Date
              </label>
              <input
                id="event-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`${FIELD} mt-1.5`}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-[12px] text-ink-soft">
                <input
                  type="checkbox"
                  checked={allDay}
                  onChange={(e) => setAllDay(e.target.checked)}
                  className="accent-[#c2933a]"
                />
                All day
              </label>
            </div>
            <div>
              <label className={LABEL} htmlFor="event-start">
                Starts
              </label>
              <input
                id="event-start"
                type="time"
                value={startTime}
                disabled={allDay}
                onChange={(e) => setStartTime(e.target.value)}
                className={`${FIELD} mt-1.5 disabled:opacity-40`}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="event-end">
                Ends <span className="font-normal text-ink-soft/70">· optional</span>
              </label>
              <input
                id="event-end"
                type="time"
                value={endTime}
                disabled={allDay}
                onChange={(e) => setEndTime(e.target.value)}
                className={`${FIELD} mt-1.5 disabled:opacity-40`}
              />
            </div>
          </div>

          <div>
            <label className={LABEL} htmlFor="event-location">
              Location
            </label>
            <input
              id="event-location"
              value={location}
              list="known-locations"
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Church, parish hall, SH82 Cafe…"
              className={`${FIELD} mt-1.5`}
            />
            <datalist id="known-locations">
              {locations.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div>
            <label className={LABEL} htmlFor="event-description">
              Description
            </label>
            <textarea
              id="event-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="A couple of lines the community will read on the calendar."
              className={`${FIELD} mt-1.5 resize-y leading-relaxed`}
            />
          </div>

          <div>
            <span className={LABEL}>Ministry</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {MINISTRIES.map((m) => {
                const active = ministries.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setMinistries((current) =>
                        current.includes(m.id)
                          ? current.filter((x) => x !== m.id)
                          : [...current, m.id],
                      )
                    }
                    aria-pressed={active}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition"
                    style={{
                      color: active ? "#fff" : m.accent,
                      backgroundColor: active ? m.accent : tint(m.accent, 0.07),
                      borderColor: tint(m.accent, active ? 1 : 0.3),
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: active ? "#fff" : m.accent }}
                      aria-hidden="true"
                    />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <PeoplePicker
            people={people}
            selected={selectedPeople}
            onChange={setSelectedPeople}
            onCreatePerson={onCreatePerson}
          />

          <div className="gilded-rule" />

          <div className="grid gap-4 sm:grid-cols-2">
            <ImageField
              label="Card image"
              hint="Shown on the schedule."
              value={cardImage}
              onChange={setCardImage}
            />
            <ImageField
              label="Hero image"
              hint="Shown when the event is opened."
              value={heroImage}
              onChange={setHeroImage}
            />
          </div>

          {error ? (
            <p className="rounded-lg border border-pomegranate/40 bg-pomegranate/8 px-3 py-2 text-[13px] text-pomegranate">
              {error}
            </p>
          ) : null}
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gold-200 bg-vellum/60 px-6 py-3.5 sm:px-8">
          <div>
            {event ? (
              confirmDelete ? (
                <span className="flex items-center gap-2 text-[12px] text-ink-soft">
                  Delete this event?
                  <button
                    type="button"
                    onClick={() => void remove()}
                    className="rounded-full bg-pomegranate px-3 py-1 text-[11px] font-semibold text-white"
                  >
                    Yes, delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-[11px] font-semibold text-marian-600 underline underline-offset-2"
                  >
                    Keep it
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="text-[12px] font-semibold text-pomegranate underline underline-offset-2"
                >
                  Delete event
                </button>
              )
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="small-caps rounded-full border border-gold-300 bg-white/70 px-4 py-2 text-[11px] font-semibold text-marian-600 transition hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving || !title.trim()}
              className="small-caps rounded-full bg-marian-600 px-5 py-2 text-[11px] font-semibold text-cream shadow-vault transition hover:bg-marian-700 disabled:opacity-50"
            >
              {saving ? "Saving…" : event ? "Save changes" : "Create event"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
