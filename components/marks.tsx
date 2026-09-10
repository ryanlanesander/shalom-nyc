import type { SVGProps } from "react";

/**
 * The Franciscan tau — the mark that tells you that you are in Admin mode.
 */
export function TauMark({ className, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 32 40"
      aria-hidden="true"
      className={className}
      fill="none"
      {...rest}
    >
      <path
        d="M4.2 4.6c0-.9.7-1.6 1.6-1.6h20.4c.9 0 1.6.7 1.6 1.6v3.2c0 .9-.7 1.6-1.6 1.6h-7.1v26.2c0 1-.8 1.8-1.8 1.8h-2.6c-1 0-1.8-.8-1.8-1.8V9.4H5.8c-.9 0-1.6-.7-1.6-1.6V4.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * A heraldic reading of the apse icon: the mandorla of light, the starred
 * halo, the mantle thrown wide, and the marian sash falling from it.
 */
export function MarianMark({ className, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 240" aria-hidden="true" className={className} {...rest}>
      <defs>
        <radialGradient id="mandorla" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#fbf0d3" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#f7e6bd" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#f7e6bd" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mantle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f2e7d3" />
        </linearGradient>
      </defs>

      {/* the mandorla of light */}
      <ellipse cx="100" cy="116" rx="74" ry="108" fill="url(#mandorla)" />
      <ellipse
        cx="100"
        cy="116"
        rx="74"
        ry="108"
        fill="none"
        stroke="#d3a951"
        strokeWidth="1.6"
      />

      {/* the mantle */}
      <path
        d="M100 74c-13 0-23 7-27 19L48 205c-1 5 2 8 7 8h90c5 0 8-3 7-8L127 93c-4-12-14-19-27-19Z"
        fill="url(#mantle)"
        stroke="#c2933a"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M100 92v121M84 100 66 209M116 100l18 109"
        stroke="#e2c47c"
        strokeWidth="1.3"
        fill="none"
      />

      {/* arms opened over the community */}
      <path
        d="M74 108c-12 6-20 15-24 27M126 108c12 6 20 15 24 27"
        stroke="#d3a951"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* the marian sash */}
      <path
        d="M76 122c16 6 32 6 48 0"
        stroke="#3d6ea0"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M124 122c3 8 3 17 0 25"
        stroke="#3d6ea0"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* the veiled head */}
      <path
        d="M100 34c-14 0-24 11-24 25 0 11 5 21 12 28h24c7-7 12-17 12-28 0-14-10-25-24-25Z"
        fill="#ffffff"
        stroke="#c2933a"
        strokeWidth="1.8"
      />
      <path
        d="M86 52c4-6 8-9 14-9s10 3 14 9"
        stroke="#e2c47c"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />

      {/* the starred halo */}
      <circle cx="100" cy="56" r="38" fill="none" stroke="#c2933a" strokeWidth="1.6" />
      <circle cx="100" cy="56" r="43" fill="none" stroke="#e2c47c" strokeWidth="1" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x = 100 + Math.cos(angle) * 40.5;
        const y = 56 + Math.sin(angle) * 40.5;
        return (
          <path
            key={i}
            d={`M${x} ${y - 3.4}l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1Z`}
            fill="#c2933a"
          />
        );
      })}
    </svg>
  );
}

/** Fine gold rays, the way they fall from the mantle in the apse. */
export function RayBurst({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 200" aria-hidden="true" className={className}>
      {Array.from({ length: 29 }).map((_, i) => {
        const angle = (i / 28) * Math.PI;
        return (
          <line
            key={i}
            x1="200"
            y1="8"
            x2={200 - Math.cos(angle) * 420}
            y2={8 + Math.sin(angle) * 420}
            stroke="#d3a951"
            strokeWidth={i % 3 === 0 ? 0.8 : 0.4}
            opacity="0.35"
          />
        );
      })}
    </svg>
  );
}

/** A small orange-blossom sprig, borrowed from the garden along the apse wall. */
export function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 24" aria-hidden="true" className={className} fill="none">
      <path d="M2 12c14 0 28-4 40-9" stroke="#78895f" strokeWidth="1.1" />
      <path d="M2 12c14 0 28 4 40 9" stroke="#78895f" strokeWidth="1.1" />
      <ellipse cx="14" cy="7" rx="4" ry="2.4" fill="#78895f" opacity="0.85" transform="rotate(-18 14 7)" />
      <ellipse cx="26" cy="4" rx="4" ry="2.4" fill="#4f5e3e" opacity="0.7" transform="rotate(-18 26 4)" />
      <ellipse cx="14" cy="17" rx="4" ry="2.4" fill="#78895f" opacity="0.85" transform="rotate(18 14 17)" />
      <ellipse cx="26" cy="20" rx="4" ry="2.4" fill="#4f5e3e" opacity="0.7" transform="rotate(18 26 20)" />
      <circle cx="49" cy="12" r="5" fill="#d98a3c" opacity="0.9" />
      <circle cx="49" cy="12" r="5" fill="none" stroke="#a2762a" strokeWidth="0.8" />
    </svg>
  );
}
