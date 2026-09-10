import { tint } from "@/lib/color";
import { ministry } from "@/lib/types";

export function MinistryChip({
  id,
  size = "md",
  onRemove,
}: {
  id: string;
  size?: "sm" | "md";
  onRemove?: () => void;
}) {
  const m = ministry(id);
  const accent = m?.accent ?? "#5b544a";
  const label = m?.label ?? id;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium ${
        size === "sm" ? "px-2 py-[1px] text-[10px]" : "px-2.5 py-0.5 text-[11px]"
      }`}
      style={{
        color: accent,
        backgroundColor: tint(accent, 0.09),
        borderColor: tint(accent, 0.32),
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />
      {label}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 rounded-full px-1 leading-none opacity-60 hover:opacity-100"
          aria-label={`Remove ${label}`}
        >
          ×
        </button>
      ) : null}
    </span>
  );
}

/** The colour a chip or bar takes in the calendar grids. */
export function accentFor(ministries: string[]): string {
  return ministry(ministries[0] ?? "")?.accent ?? "#a2762a";
}
