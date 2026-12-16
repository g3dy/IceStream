"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { RAILS, SLIDES, tmdb, type Title } from "./data";
import { Icon } from "./Icon";
import { GlowEdge } from "./InteractionLayer";
import { api, certOf, details, leavingIn, runtimeOf, SOURCE_TYPE, titlesOf, trailersOf, whereToWatch, type Details, type Source, type TmdbPage, type Video } from "./live";
import { useLive } from "./live-context";
import { TmdbMark } from "./TmdbMark";

export type SheetTitle = Title & { overview?: string; backdrop?: string | null; cert?: string; runtime?: string };

type Ctx = { open: (t: SheetTitle) => void; surprise: () => void };
const SheetCtx = createContext<Ctx | null>(null);

export function useTitleSheet() {
  const ctx = useContext(SheetCtx);
  if (!ctx) throw new Error("useTitleSheet must be used inside <TitleSheetProvider>");
  return ctx;
}

/** Every distinct title in the built-in catalog, used by search and "Surprise me" without live data. */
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

/* ------------------------------------------------------ live sections --- */

/** Brand colours for common Watchmode services (CineVault's platform buttons). */
const BRAND: Record<number, string> = {
  203: "#e50914",
  26: "#00a8e1",
  372: "#113ccf",
  387: "#5822b4",
  157: "#1ce783",
  371: "#2b2b30",
  389: "#f5a623",
  444: "#0064ff",
  636: "#282828",
};
const DARK_TEXT = new Set([157, 389]);

type Extra = { status: "loading" | "ready" | "error"; details?: Details; sources?: Source[] | null };

function useTitleExtras(t: SheetTitle | null, live: { tmdb: boolean; watchmode: boolean }): Extra {
  const key = t?.id && t.type && live.tmdb ? `${t.type}:${t.id}` : "";
  const [state, setState] = useState<{ key: string; value: Extra }>({ key: "", value: { status: "loading" } });
  useEffect(() => {
    if (!key || !t?.id || !t.type) return;
    let alive = true;
    const { id, type } = t;
    Promise.all([details(id, type), live.watchmode ? whereToWatch(id, type).catch(() => null) : Promise.resolve(null)])
      .then(([d, sources]) => alive && setState({ key, value: { status: "ready", details: d, sources } }))
      .catch(() => alive && setState({ key, value: { status: "error" } }));
    return () => {
      alive = false;
    };
  }, [key, t, live.watchmode]);
  return state.key === key ? state.value : { status: "loading" };
}

function Spinner({ label }: { label: string }) {
  return (
    <p className="sheet-loading">
      <span className="spin-ring" aria-hidden="true" />
      {label}
    </p>
  );
}

function Trailers({ videos, onPlay }: { videos: Video[]; onPlay: (v: Video) => void }) {
  if (!videos.length) return <p className="sheet-empty">No trailers for this title yet.</p>;
  return (
    <div className="trailer-strip rail">
      {videos.map((v) => (
        <button key={v.key} type="button" className="trailer-thumb" data-control="" title={v.name} onClick={() => onPlay(v)}>
          <span className="press-content">
            <img
              src={`https://i.ytimg.com/vi/${v.key}/mqdefault.jpg`}
              alt=""
              loading="lazy"
              decoding="async"
              onError={(e) => (e.currentTarget.style.visibility = "hidden")}
            />
            <span className="tt-play" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path d="M7.25 6.67v10.66L16.5 12z" fill="currentColor" />
              </svg>
            </span>
            <span className="tt-name">{v.name}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function WhereToWatch({ sources }: { sources: Source[] | null | undefined }) {
  if (!sources?.length) return <p className="sheet-empty">Not currently streaming in the US.</p>;
  return (
    <div className="stream-grid">
      {sources.map((s) => {
        const days = leavingIn(s);
        const brand = BRAND[s.source_id];
        return (
          <a
            key={s.source_id}
            href={s.web_url}
            target="_blank"
            rel="noopener noreferrer"
            className="stream-btn"
            data-control=""
            style={brand ? ({ "--brand": brand, "--brand-ink": DARK_TEXT.has(s.source_id) ? "#08090c" : "#fff" } as CSSProperties) : undefined}
          >
            <span className="press-content">
              <span className="s-name">{s.name}</span>
              <span className="s-type">{SOURCE_TYPE[s.type] ?? s.type}</span>
              {days ? <span className="s-leaving">Leaves in {days}d</span> : null}
            </span>
          </a>
        );
      })}
    </div>
  );
}

/* --------------------------------------------------------------- sheet --- */

/**
 * Title details dialog (styled as the site's modal shell). Opened from
 * posters, the hero, search and the header's "Surprise me". With live data it
 * adds the age rating, runtime, genres, trailers and where to watch.
 */
export function TitleSheetProvider({ children }: { children: ReactNode }) {
  const live = useLive();
  const [title, setTitle] = useState<SheetTitle | null>(null);
  const [trailer, setTrailer] = useState<Video | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const trailerRef = useRef<HTMLDialogElement>(null);
  const extra = useTitleExtras(title, live);

  const open = useCallback((t: SheetTitle) => {
    if (t.id) {
      setTitle(t);
      return;
    }
    const full = CATALOG.find((c) => c.title === t.title);
    setTitle({ ...full, ...t, poster: t.poster ?? full?.poster ?? null, overview: t.overview ?? full?.overview });
  }, []);

  const surprise = useCallback(() => {
    if (live.tmdb) {
      const page = 1 + Math.floor(Math.random() * 5);
      api<TmdbPage>("tmdb", `/trending/all/week?language=en-US&page=${page}`)
        .then((res) => {
          const pool = titlesOf(res, "movie");
          if (pool.length) open(pool[Math.floor(Math.random() * pool.length)]);
        })
        .catch(() => undefined);
      return;
    }
    const pool = CATALOG.filter((c) => c.poster);
    open(pool[Math.floor(Math.random() * pool.length)]);
  }, [open, live.tmdb]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (title && !d.open) d.showModal();
    if (!title && d.open) d.close();
  }, [title]);

  useEffect(() => {
    const d = trailerRef.current;
    if (!d) return;
    if (trailer && !d.open) d.showModal();
    if (!trailer && d.open) d.close();
  }, [trailer]);

  const value = useMemo(() => ({ open, surprise }), [open, surprise]);

  const isLive = Boolean(title?.id && title.type && live.tmdb);
  const d = extra.details;
  const type = title?.type ?? "movie";
  const cert = title?.cert || (d ? certOf(d, type) : "");
  const runtime = title?.runtime || (d ? runtimeOf(d, type) : "");
  const meta = [title?.year, cert, runtime, isLive ? (type === "tv" ? "Series" : "Movie") : ""].filter(Boolean) as string[];
  const overview = title?.overview || d?.overview || "No synopsis has been added for this title yet.";
  const watchNow = extra.sources?.find((s) => s.type === "sub" || s.type === "free") ?? extra.sources?.[0];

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
          <div className="panel is-modal glow-surface" style={{ "--glow-depth": 0.65 } as CSSProperties}>
            {isLive && title.backdrop ? (
              <div className="sheet-art" aria-hidden="true">
                <img src={tmdb(title.backdrop, "w780")} alt="" />
              </div>
            ) : null}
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
                  {meta.map((m, i) => (
                    <span key={m} className="flex items-center gap-x-2.5">
                      {i > 0 || title.rating ? (
                        <span className="sep opacity-40" aria-hidden="true">
                          ·
                        </span>
                      ) : null}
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
                ) : title.backdrop && !isLive ? (
                  <img src={tmdb(title.backdrop, "w780")} alt="" className="w-full rounded-(--r-sm) sm:w-[260px] sm:self-start" style={{ aspectRatio: "16 / 9", objectFit: "cover" }} />
                ) : null}
                <div className="min-w-0">
                  {d?.tagline ? <p className="mb-2 text-[14px] italic text-ink-3">{d.tagline}</p> : null}
                  <p className="text-[15px] leading-[1.6] text-ink-2">{overview}</p>
                  {d?.genres?.length ? (
                    <p className="sheet-genres">
                      {d.genres.map((g) => (
                        <span key={g.id} className="badge">
                          {g.name}
                        </span>
                      ))}
                    </p>
                  ) : null}
                  {!isLive ? <p className="mt-4 text-[13px] text-ink-3">Playback isn&apos;t included in this IceStream build.</p> : null}
                </div>
              </div>
              {isLive ? (
                <>
                  <h3 className="sheet-label">Trailers &amp; clips</h3>
                  {extra.status === "loading" ? <Spinner label="Loading trailers…" /> : <Trailers videos={d ? trailersOf(d) : []} onPlay={setTrailer} />}
                  {live.watchmode ? (
                    <>
                      <h3 className="sheet-label">Where to watch</h3>
                      {extra.status === "loading" ? <Spinner label="Finding streaming options…" /> : <WhereToWatch sources={extra.sources} />}
                    </>
                  ) : null}
                </>
              ) : null}
            </div>
            <footer className="foot is-modal">
              {isLive && live.watchmode && watchNow?.web_url ? (
                <a href={watchNow.web_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm glow-surface" data-control="">
                  <span className="press-content">
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7.25 6.67v10.66L16.5 12z" fill="currentColor" />
                    </svg>
                    Watch on {watchNow.name}
                  </span>
                  <GlowEdge />
                </a>
              ) : null}
              <button type="button" className="btn btn-secondary btn-sm glow-surface" data-control="" onClick={() => setTitle(null)}>
                <span className="press-content">Close</span>
                <GlowEdge />
              </button>
            </footer>
            <GlowEdge />
          </div>
        ) : null}
      </dialog>
      <dialog
        ref={trailerRef}
        className="trailer-dialog"
        aria-label={trailer ? `${title?.title ?? ""}: ${trailer.name}` : "Trailer"}
        onClose={() => setTrailer(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setTrailer(null);
        }}
      >
        {trailer ? (
          <div className="trailer-box">
            <div className="trailer-bar">
              <p className="trailer-title">
                {title?.title} <span>· {trailer.name}</span>
              </p>
              <button type="button" className="icon-btn close is-modal glow-surface" aria-label="Close trailer" data-control="" onClick={() => setTrailer(null)}>
                <span className="press-content">
                  <Icon name="close" size={18} />
                </span>
                <GlowEdge />
              </button>
            </div>
            <div className="trailer-frame">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0&modestbranding=1`}
                title={trailer.name}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        ) : null}
      </dialog>
    </SheetCtx.Provider>
  );
}
