"use client";

import type { ReactNode } from "react";

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function safeHref(href: string): string | null {
  return /^(https?:\/\/|mailto:)/i.test(href) ? href : null;
}

/** Bold, italic, code and links — the handful of marks a to-do list needs. */
export function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let index = 0;
  let match: RegExpExecArray | null;

  INLINE.lastIndex = 0;
  while ((match = INLINE.exec(text)) !== null) {
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index));
    const token = match[0];
    const key = `${keyPrefix}-${index}`;
    index += 1;

    if (token.startsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code key={key} className="rounded bg-marble px-1 py-[1px] font-mono text-[12px]">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const label = token.slice(1, token.indexOf("]"));
      const href = safeHref(token.slice(token.indexOf("(") + 1, -1));
      nodes.push(
        href ? (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="text-marian-600 underline underline-offset-2"
          >
            {label}
          </a>
        ) : (
          <span key={key}>{label}</span>
        ),
      );
    } else {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    }
    cursor = match.index + token.length;
  }

  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

export type TodoLine =
  | { kind: "task"; index: number; done: boolean; text: string; indent: number }
  | { kind: "heading"; index: number; level: number; text: string }
  | { kind: "bullet"; index: number; text: string; indent: number }
  | { kind: "quote"; index: number; text: string }
  | { kind: "rule"; index: number }
  | { kind: "blank"; index: number }
  | { kind: "text"; index: number; text: string };

const TASK = /^(\s*)[-*]\s+\[( |x|X)\]\s?(.*)$/;
const BULLET = /^(\s*)[-*]\s+(.*)$/;
const HEADING = /^(#{1,4})\s+(.*)$/;

export function parseTodoDoc(content: string): TodoLine[] {
  return content.split("\n").map((line, index) => {
    const task = TASK.exec(line);
    if (task) {
      return {
        kind: "task",
        index,
        done: task[2].toLowerCase() === "x",
        text: task[3],
        indent: Math.floor(task[1].length / 2),
      };
    }
    const heading = HEADING.exec(line);
    if (heading) {
      return { kind: "heading", index, level: heading[1].length, text: heading[2] };
    }
    if (/^\s*(---|\*\*\*)\s*$/.test(line)) return { kind: "rule", index };
    if (/^\s*>\s?/.test(line)) {
      return { kind: "quote", index, text: line.replace(/^\s*>\s?/, "") };
    }
    const bullet = BULLET.exec(line);
    if (bullet) {
      return {
        kind: "bullet",
        index,
        text: bullet[2],
        indent: Math.floor(bullet[1].length / 2),
      };
    }
    if (line.trim() === "") return { kind: "blank", index };
    return { kind: "text", index, text: line };
  });
}

/** Flip a single checkbox in the source, leaving every other byte alone. */
export function toggleTask(content: string, lineIndex: number): string {
  const lines = content.split("\n");
  const line = lines[lineIndex];
  if (line === undefined) return content;
  const task = TASK.exec(line);
  if (!task) return content;
  lines[lineIndex] = task[2].toLowerCase() === "x"
    ? line.replace(/\[[xX]\]/, "[ ]")
    : line.replace(/\[ \]/, "[x]");
  return lines.join("\n");
}
