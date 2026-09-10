"use client";

import { useMemo, useState } from "react";
import type { EventPerson, Person } from "@/lib/types";

export function PeoplePicker({
  people,
  selected,
  onChange,
  onCreatePerson,
}: {
  people: Person[];
  selected: EventPerson[];
  onChange: (next: EventPerson[]) => void;
  onCreatePerson: (name: string) => Promise<Person | null>;
}) {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);

  const chosen = useMemo(() => new Set(selected.map((p) => p.personId)), [selected]);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return people
      .filter((p) => !chosen.has(p.id))
      .filter((p) => (needle ? p.name.toLowerCase().includes(needle) : true))
      .slice(0, 6);
  }, [people, chosen, query]);

  const exactExists = people.some(
    (p) => p.name.toLowerCase() === query.trim().toLowerCase(),
  );

  function add(person: Person) {
    onChange([...selected, { personId: person.id, name: person.name, role: null }]);
    setQuery("");
  }

  async function addNew() {
    const name = query.trim();
    if (!name || busy) return;
    setBusy(true);
    const person = await onCreatePerson(name);
    setBusy(false);
    if (person) add(person);
  }

  return (
    <div>
      <label className="small-caps block text-[11px] font-semibold text-marian-600">
        People
      </label>

      {selected.length > 0 ? (
        <ul className="mt-1.5 space-y-1.5">
          {selected.map((person) => (
            <li key={person.personId} className="flex items-center gap-2">
              <span className="flex-1 truncate rounded-lg border border-marian-200 bg-marian-50 px-2.5 py-1.5 text-[13px] text-marian-800">
                {person.name}
              </span>
              <input
                value={person.role ?? ""}
                onChange={(e) =>
                  onChange(
                    selected.map((p) =>
                      p.personId === person.personId ? { ...p, role: e.target.value } : p,
                    ),
                  )
                }
                placeholder="role (cantor, lead…)"
                className="w-40 rounded-lg border border-gold-200 bg-white/80 px-2.5 py-1.5 text-[12px] outline-none focus:border-gold-400"
              />
              <button
                type="button"
                onClick={() => onChange(selected.filter((p) => p.personId !== person.personId))}
                aria-label={`Remove ${person.name}`}
                className="rounded-full px-2 py-1 text-[13px] text-ink-soft transition hover:bg-pomegranate/10 hover:text-pomegranate"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (matches.length > 0) add(matches[0]);
              else if (query.trim() && !exactExists) void addNew();
            }
          }}
          placeholder="Search the roster, or type a new name…"
          className="w-full rounded-lg border border-gold-200 bg-white/80 px-2.5 py-1.5 text-[13px] outline-none focus:border-gold-400"
        />
        {query.trim() || matches.length > 0 ? (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {matches.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => add(person)}
                className="rounded-full border border-gold-200 bg-white/80 px-2.5 py-1 text-[12px] text-ink transition hover:border-gold-400 hover:bg-gold-100"
              >
                + {person.name}
              </button>
            ))}
            {query.trim() && !exactExists ? (
              <button
                type="button"
                onClick={() => void addNew()}
                disabled={busy}
                className="rounded-full border border-dashed border-marian-300 px-2.5 py-1 text-[12px] font-medium text-marian-600 transition hover:bg-marian-50 disabled:opacity-50"
              >
                {busy ? "Adding…" : `Add “${query.trim()}” to the roster`}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
