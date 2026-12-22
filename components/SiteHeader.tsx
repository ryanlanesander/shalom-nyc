import Link from "next/link";
import { usesSheets } from "@/lib/calendars";
import { MarianMark } from "./marks";

export function SiteHeader({ current }: { current?: "schedule" | "cell" }) {
  const sheets = usesSheets();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-gold-200/70 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <MarianMark className="h-10 w-9 shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="display block text-[16px] font-medium text-marian-800 sm:text-[17px]">
              <span className="sm:hidden">Shalom NYC</span>
              <span className="hidden sm:inline">Shalom Catholic Community</span>
            </span>
            <span className="small-caps block text-[10px] font-semibold text-gold-600">
              New York City
            </span>
          </span>
        </Link>

        <nav className="flex shrink-0 items-center gap-1 text-[13px]">
          <Link
            href="/#schedule"
            className={`small-caps hidden rounded-full px-3 py-1.5 text-[11px] font-semibold transition hover:bg-gold-100 min-[420px]:block ${
              current === "schedule" ? "text-marian-800" : "text-marian-600"
            }`}
          >
            Schedule
          </Link>
          {sheets ? null : (
            <Link
              href="/#community"
              className="small-caps hidden rounded-full px-3 py-1.5 sm:block text-[11px] font-semibold text-marian-600 transition hover:bg-gold-100"
            >
              Community
            </Link>
          )}
          <Link
            href={sheets ? "/cell" : "/admin"}
            className="small-caps rounded-full border border-gold-300/80 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-gold-700 transition hover:bg-gold-100"
          >
            {sheets ? "Cell calendar" : "Admin"}
          </Link>
        </nav>
      </div>
    </header>
  );
}
