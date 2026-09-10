import { Sprig } from "./marks";

export function SiteFooter() {
  return (
    <footer className="no-print mt-16 border-t border-gold-200/70 bg-vellum/60">
      <div className="mx-auto max-w-6xl px-5 py-10 text-center">
        <Sprig className="mx-auto h-4 w-14 opacity-70" />
        <p className="script mt-3 text-[16px] text-marian-700">
          Suscepit Israel puerum suum, recordatus misericordiae suae
        </p>
        <p className="mt-1 text-[12px] text-ink-soft">
          “He has helped his servant Israel, remembering his mercy.” — Luke 1:54
        </p>
        <div className="gilded-rule mx-auto my-5 max-w-xs" />
        <p className="small-caps text-[11px] font-semibold text-ink-soft/80">
          Shalom Catholic Community · New York City · shalomccnyc.com
        </p>
      </div>
    </footer>
  );
}
