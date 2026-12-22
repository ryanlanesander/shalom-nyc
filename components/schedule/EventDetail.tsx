"use client";

import { CloseButton, Modal } from "@/components/Modal";
import { formatDateLong, formatTimeRange } from "@/lib/dates";
import type { CalendarEvent } from "@/lib/types";
import { Sprig } from "@/components/marks";
import { MinistryChip } from "./MinistryChip";
import { PeopleIcon, PinIcon } from "./EventCard";

export function EventDetail({
  event,
  onClose,
  showPeople = false,
  footer,
}: {
  event: CalendarEvent | null;
  onClose: () => void;
  showPeople?: boolean;
  footer?: React.ReactNode;
}) {
  return (
    <Modal open={Boolean(event)} onClose={onClose} labelledBy="event-detail-title" wide>
      {event ? (
        <div className="relative">
          <CloseButton onClose={onClose} />

          {event.heroImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.heroImage}
              alt=""
              className="h-52 w-full border-b border-gold-200 object-cover sm:h-64"
            />
          ) : (
            <div className="apse-wash relative flex h-20 items-end justify-center border-b border-gold-200">
              <Sprig className="mb-3 h-4 w-14 opacity-60" />
            </div>
          )}

          <div className="px-6 py-5 sm:px-8 sm:py-6">
            <div className="small-caps text-[12px] font-semibold text-gold-600">
              {formatDateLong(event.startsAt.slice(0, 10))}
            </div>
            <h2
              id="event-detail-title"
              className="display mt-1 text-[28px] leading-tight font-medium text-marian-800 sm:text-[32px]"
            >
              {event.title}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-soft">
              {formatTimeRange(event) ? (
                <span className="inline-flex items-center gap-1.5">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-marian-400" fill="none" aria-hidden="true">
                    <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.2" />
                    <path d="M8 4.6V8l2.4 1.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                  {formatTimeRange(event)}
                </span>
              ) : null}
              {event.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <PinIcon className="h-3.5 w-3.5 text-marian-400" />
                  {event.location}
                </span>
              ) : null}
            </div>

            {event.ministries.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {event.ministries.map((m) => (
                  <MinistryChip key={m} id={m} />
                ))}
              </div>
            ) : null}

            {event.description ? (
              <>
                <div className="gilded-rule my-5" />
                <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink">
                  {event.description}
                </p>
              </>
            ) : null}

            {showPeople && event.people.length > 0 ? (
              <>
                <div className="gilded-rule my-5" />
                <div className="small-caps mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-marian-600">
                  <PeopleIcon className="h-3.5 w-3.5" /> Serving
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {event.people.map((person) => (
                    <li
                      key={person.personId}
                      className="rounded-full border border-marian-200 bg-marian-50 px-2.5 py-0.5 text-[12px] text-marian-700"
                    >
                      {person.name}
                      {person.role ? (
                        <span className="text-marian-400"> · {person.role}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {footer ? <div className="mt-6">{footer}</div> : null}

            {!footer ? (
              <div className="mt-6 flex justify-center">
                <Sprig className="h-4 w-12 opacity-60" />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
