"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { RAILS, SLIDES, tmdb, type Title } from "./data";
import { Icon } from "./Icon";
import { GlowEdge } from "./InteractionLayer";
import { TmdbMark } from "./TmdbMark";

export type SheetTitle = Title & { overview?: string; backdrop?: string; cert?: string; runtime?: string };

type Ctx = { open: (t: SheetTitle) => void; surprise: () => void };
const SheetCtx = createContext<Ctx | null>(null);

export function useTitleSheet() {
  const ctx = useContext(SheetCtx);
  if (!ctx) throw new Error("useTitleSheet must be used inside <TitleSheetProvider>");
  return ctx;
}

/** Every distinct title on the page, used by search and "Surprise me". */
export const CATALOG: SheetTitle[] = (() => {
  const seen = new Map<string, SheetTitle>();
  for (const s of SLIDES) {
    seen.set(s.title, { title: s.title, year: s.year, rating: s.rating, poster: null, overview: s.overview, backdrop: s.backdrop, cert: s.cert, runtime: s.runtime });
  }
  for (const r of RAILS) {
    for (const t of r.items) {
      const prev = seen.get(t.title);
      seen.set(t.title, { ...t, ...prev, poster: prev?.poster ?? t.poster });
    }
  }
  return [...seen.values()];
})();

/**
 * Title details dialog (styled as the site's modal shell). Opened from
 * posters, the hero's "More Info", and the header's "Surprise me".
 */
export function TitleSheetProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState<SheetTitle | null>(null);
  const ref = useRef<HTMLDialogElement>(null);

  const open = useCallback((t: SheetTitle) => {
    const full = CATALOG.find((c) => c.title === t.title);
    setTitle({ ...full, ...t, poster: t.poster ?? full?.poster ?? null, overview: t.overview ?? full?.overview });
  }, []);

  const surprise = useCallback(() => {
    const pool = CATALOG.filter((c) => c.poster);
    open(pool[Math.floor(Math.random() * pool.length)]);
  }, [open]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (title && !d.open) d.showModal();
    if (!title && d.open) d.close();
  }, [title]);

  const value = useMemo(() => ({ open, surprise }), [open, surprise]);

  return (
    <SheetCtx.Provider value={value}>
      {children}
      <dialog
        ref={ref}
        className="shell wide is-modal"
        aria-labelledby="title-sheet-heading"
        onClose={() => setTitle(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setTitle(null);
        }}
      >
        {title ? (
          <div className="panel is-modal glow-surface" style={{ "--glow-depth": 0.65 } as React.CSSProperties}>
            <header className="head is-modal">
              <div className="heading is-modal">
                <h2 className="title is-modal" id="title-sheet-heading">
                  {title.title}
                </h2>
                <p className="desc is-modal tnum flex flex-wrap items-center gap-x-2.5">
                  {title.rating ? (
                    <span className="flex items-center gap-1.5 font-semibold text-ink">
                      <TmdbMark height={12} />
                      {title.rating}
                    </span>
                  ) : null}
                  {[title.year, title.cert, title.runtime].filter(Boolean).map((m) => (
                    <span key={m} className="flex items-center gap-x-2.5">
                      <span className="sep opacity-40" aria-hidden="true">
                        ·
                      </span>
                      {m}
                    </span>
                  ))}
                </p>
              </div>
              <button type="button" className="icon-btn close is-modal glow-surface" aria-label="Close" data-control="" onClick={() => setTitle(null)}>
                <span className="press-content">
                  <Icon name="close" size={18} />
                </span>
                <GlowEdge />
              </button>
            </header>
            <div className="body is-modal">
              <div className="flex flex-col gap-5 sm:flex-row">
                {title.poster ? (
                  <img
                    src={tmdb(title.poster, "w342")}
                    alt=""
                    className="w-[132px] shrink-0 self-start rounded-(--r-sm) shadow-[inset_0_0_0_1px_#ffffff12]"
                    style={{ aspectRatio: "2 / 3" }}
                  />
                ) : title.backdrop ? (
                  <img src={tmdb(title.backdrop, "w780")} alt="" className="w-full rounded-(--r-sm) sm:w-[260px] sm:self-start" style={{ aspectRatio: "16 / 9", objectFit: "cover" }} />
                ) : null}
                <div className="min-w-0">
                  <p className="text-[15px] leading-[1.6] text-ink-2">
                    {title.overview ?? "No synopsis has been added for this title yet."}
                  </p>
                  <p className="mt-4 text-[13px] text-ink-3">Playback isn&apos;t included in this IceStream build.</p>
                </div>
              </div>
            </div>
            <footer className="foot is-modal">
              <button type="button" className="btn btn-secondary btn-sm glow-surface" data-control="" onClick={() => setTitle(null)}>
                <span className="press-content">Close</span>
                <GlowEdge />
              </button>
            </footer>
            <GlowEdge />
          </div>
        ) : null}
      </dialog>
    </SheetCtx.Provider>
  );
}
