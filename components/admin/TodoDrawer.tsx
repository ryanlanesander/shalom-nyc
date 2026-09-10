"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Sprig } from "@/components/marks";
import type { SessionUser } from "@/lib/types";
import { parseTodoDoc, renderInline, toggleTask } from "./markdown";

const STARTER = `# This week

- [ ] Confirm cantor for Sunday
- [ ] Order coffee for **SH82 Cafe**
- [ ] Send the core team the new schedule

## Later

- [ ] Book the hall for the Advent retreat
`;

export function TodoDrawer({
  open,
  user,
  onClose,
}: {
  open: boolean;
  user: SessionUser;
  onClose: () => void;
}) {
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<"list" | "source">("list");
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "saved" | "error">("idle");
  const timer = useRef<number | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (!open || loaded.current) return;
    loaded.current = true;
    setStatus("loading");
    fetch("/api/todos")
      .then((r) => r.json())
      .then((data: { content?: string }) => {
        setContent(data.content ?? "");
        setStatus("idle");
      })
      .catch(() => setStatus("error"));
  }, [open]);

  const persist = useCallback((next: string) => {
    setStatus("saving");
    fetch("/api/todos", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: next }),
    })
      .then((r) => (r.ok ? setStatus("saved") : setStatus("error")))
      .catch(() => setStatus("error"));
  }, []);

  const update = useCallback(
    (next: string, immediate = false) => {
      setContent(next);
      if (timer.current) window.clearTimeout(timer.current);
      if (immediate) persist(next);
      else timer.current = window.setTimeout(() => persist(next), 700);
    },
    [persist],
  );

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const lines = parseTodoDoc(content);
  const tasks = lines.filter((l) => l.kind === "task") as Extract<
    ReturnType<typeof parseTodoDoc>[number],
    { kind: "task" }
  >[];
  const done = tasks.filter((t) => t.done).length;

  return (
    <div className="no-print fixed inset-0 z-40 flex justify-end">
      <div
        className="absolute inset-0 bg-marian-900/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="rise relative flex h-full w-full max-w-md flex-col border-l border-gold-300/70 bg-cream shadow-lifted"
        role="dialog"
        aria-modal="true"
        aria-label="Your to-do list"
      >
        <header className="apse-wash border-b border-gold-200 px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="small-caps text-[11px] font-semibold text-gold-600">To do</p>
              <h2 className="display text-[22px] font-medium text-marian-800">{user.name}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close the to-do list"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-300/70 bg-cream/80 text-ink-soft hover:text-ink"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex rounded-full border border-gold-300/70 bg-white/70 p-0.5">
              {(["list", "source"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMode(item)}
                  className={`small-caps rounded-full px-3 py-1 text-[10px] font-semibold transition ${
                    mode === item ? "bg-marian-600 text-cream" : "text-marian-600 hover:bg-gold-100"
                  }`}
                >
                  {item === "list" ? "Checklist" : "Markdown"}
                </button>
              ))}
            </div>
            {tasks.length > 0 ? (
              <span className="text-[11px] font-semibold text-ink-soft">
                {done}/{tasks.length} done
              </span>
            ) : null}
          </div>
        </header>

        <div className="thin-scroll flex-1 overflow-y-auto px-5 py-4">
          {mode === "source" ? (
            <textarea
              value={content}
              onChange={(e) => update(e.target.value)}
              spellCheck={false}
              placeholder={STARTER}
              className="h-full min-h-[60vh] w-full resize-none rounded-lg border border-gold-200 bg-white/80 p-3 font-mono text-[13px] leading-relaxed outline-none focus:border-gold-400"
            />
          ) : content.trim() === "" ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gold-300 bg-vellum/50 px-6 py-10 text-center">
              <Sprig className="h-5 w-14 opacity-70" />
              <p className="script text-[15px] text-ink-soft">
                Nothing on your list yet.
              </p>
              <button
                type="button"
                onClick={() => update(STARTER, true)}
                className="small-caps rounded-full border border-gold-300 bg-white/80 px-4 py-1.5 text-[11px] font-semibold text-gold-700 hover:bg-white"
              >
                Start a list
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              {lines.map((line) => {
                if (line.kind === "blank") return <div key={line.index} className="h-2" />;
                if (line.kind === "rule") {
                  return <div key={line.index} className="gilded-rule my-3" />;
                }
                if (line.kind === "heading") {
                  const size =
                    line.level === 1 ? "text-[19px]" : line.level === 2 ? "text-[16px]" : "text-[14px]";
                  return (
                    <h3
                      key={line.index}
                      className={`display mt-3 font-medium text-marian-800 ${size}`}
                    >
                      {renderInline(line.text, `h${line.index}`)}
                    </h3>
                  );
                }
                if (line.kind === "quote") {
                  return (
                    <p
                      key={line.index}
                      className="script border-l-2 border-gold-300 pl-3 text-[14px] text-ink-soft"
                    >
                      {renderInline(line.text, `q${line.index}`)}
                    </p>
                  );
                }
                if (line.kind === "bullet") {
                  return (
                    <p
                      key={line.index}
                      className="flex gap-2 text-[13px] text-ink"
                      style={{ paddingLeft: line.indent * 16 }}
                    >
                      <span className="text-gold-500">·</span>
                      <span>{renderInline(line.text, `b${line.index}`)}</span>
                    </p>
                  );
                }
                if (line.kind === "task") {
                  return (
                    <label
                      key={line.index}
                      className="flex cursor-pointer items-start gap-2.5 rounded-md px-1 py-1 transition hover:bg-vellum/70"
                      style={{ paddingLeft: 4 + line.indent * 16 }}
                    >
                      <input
                        type="checkbox"
                        checked={line.done}
                        onChange={() => update(toggleTask(content, line.index), true)}
                        className="mt-[3px] h-3.5 w-3.5 accent-[#c2933a]"
                      />
                      <span
                        className={`text-[13px] leading-relaxed ${
                          line.done ? "text-ink-soft/60 line-through" : "text-ink"
                        }`}
                      >
                        {renderInline(line.text, `t${line.index}`)}
                      </span>
                    </label>
                  );
                }
                return (
                  <p key={line.index} className="text-[13px] leading-relaxed text-ink">
                    {renderInline(line.text, `p${line.index}`)}
                  </p>
                );
              })}
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-gold-200 bg-vellum/60 px-5 py-3">
          <span className="text-[11px] text-ink-soft">
            {status === "saving"
              ? "Saving…"
              : status === "saved"
                ? "Saved to your account"
                : status === "loading"
                  ? "Loading…"
                  : status === "error"
                    ? "Could not save — check your connection."
                    : "Markdown in, checklist out."}
          </span>
          {mode === "list" ? (
            <button
              type="button"
              onClick={() => {
                update(`${content.replace(/\s*$/, "")}\n- [ ] `, false);
                setMode("source");
              }}
              className="small-caps rounded-full border border-gold-300 bg-white/80 px-3 py-1 text-[10px] font-semibold text-gold-700 hover:bg-white"
            >
              + Add a line
            </button>
          ) : null}
        </footer>
      </aside>
    </div>
  );
}
