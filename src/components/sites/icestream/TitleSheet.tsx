"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { RAILS, SLIDES, tmdb, type Title } from "./data";
import { EMBED_SOURCES, embedUrl } from "./embed";
import { Icon } from "./Icon";
import { GlowEdge } from "./InteractionLayer";
import {
  api,
  certOf,
  details,
  isFuture,
  leavingIn,
  logoOf,
  longDate,
  minutes,
  money,
  releasedWithin,
  runtimeOf,
  seasonEpisodes,
  SOURCE_TYPE,
  titlesOf,
  trailersOf,
  whereToWatch,
  type Details,
  type Episode,
  type LiveTitle,
  type MediaType,
  type SeasonInfo,
  type Source,
  type TmdbPage,
  type Video,
} from "./live";
import { useLive } from "./live-context";
import { TmdbMark } from "./TmdbMark";

export type SheetTitle = Title & { overview?: string; backdrop?: string | null; cert?: string; runtime?: string };

type OpenOptions = { play?: boolean };
type Ctx = { open: (t: SheetTitle, opts?: OpenOptions) => void; surprise: () => void };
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

/* ------------------------------------------------------------- data --- */

/** Brand colours for common Watchmode services. */
const BRAND: Record<number, string> = {
  203: "#e50914",
  26: "#00a8e1",
  372: "#113ccf",
  387: "#5822b4",
  157: "#1ce783",
  371: "#3a3a40",
  389: "#f5a623",
  444: "#0064ff",
  636: "#282828",
};

type Extra = { status: "loading" | "ready" | "error"; details?: Details; sources?: Source[] | null };

const keyOf = (t: SheetTitle | null) => (t?.id && t.type ? `${t.type}:${t.id}` : "");

function useTitleExtras(t: SheetTitle | null, live: { tmdb: boolean; watchmode: boolean }): Extra {
  const key = live.tmdb ? keyOf(t) : "";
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

/* ------------------------------------------------------------ pieces --- */

function Spinner({ label }: { label: string }) {
  return (
    <p className="sheet-loading">
      <span className="spin-ring" aria-hidden="true" />
      {label}
    </p>
  );
}

const PlayGlyph = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7.25 6.67v10.66L16.5 12z" fill="currentColor" />
  </svg>
);

function SourceTile({ s }: { s: Source }) {
  const days = leavingIn(s);
  const price = s.price ? `$${s.price.toFixed(2)}` : "";
  const brand = BRAND[s.source_id] ?? "var(--theme-c)";
  return (
    <a href={s.web_url} target="_blank" rel="noopener noreferrer" className="tv-source glow-surface" data-control="" style={{ "--brand": brand } as CSSProperties}>
      <span className="press-content">
        <span className="tv-source-mark" aria-hidden="true">
          {s.name.slice(0, 1)}
        </span>
        <span className="tv-source-copy">
          <span className="tv-source-name">{s.name}</span>
          <span className="tv-source-type">
            {SOURCE_TYPE[s.type] ?? s.type}
            {price ? ` · ${price}` : ""}
            {s.format ? ` · ${s.format}` : ""}
          </span>
        </span>
        {days ? <span className="tv-source-leaving">Leaves in {days}d</span> : null}
        <Icon name="arrowRight" size={16} className="tv-source-go" />
      </span>
      <GlowEdge />
    </a>
  );
}

function WhereToWatch({ sources, recent, upcoming }: { sources: Source[] | null | undefined; recent: boolean; upcoming: string }) {
  if (!sources?.length) {
    return (
      <p className="tv-empty">
        {upcoming
          ? `Coming ${upcoming}. Streaming options show up here once it lands on a service.`
          : recent
            ? "Now playing in theaters. Streaming options show up here once it lands on a service."
            : "Not streaming in the US right now."}
      </p>
    );
  }
  return (
    <div className="tv-sources">
      {sources.map((s) => (
        <SourceTile key={s.source_id} s={s} />
      ))}
    </div>
  );
}

function Facts({ d, type }: { d: Details; type: MediaType }) {
  const crew = d.credits?.crew ?? [];
  const directors = crew.filter((c) => c.job === "Director").map((c) => c.name);
  const writers = [...new Set(crew.filter((c) => c.job === "Screenplay" || c.job === "Writer").map((c) => c.name))];
  const cast = (d.credits?.cast ?? []).slice(0, 3).map((c) => c.name);
  const lang = d.spoken_languages?.find((l) => l.iso_639_1 === d.original_language)?.english_name ?? d.spoken_languages?.[0]?.english_name;
  const rows: [string, string][] =
    type === "tv"
      ? [
          ["Created by", (d.created_by ?? []).map((c) => c.name).join(", ")],
          ["Starring", cast.join(", ")],
          ["First aired", longDate(d.first_air_date)],
          ["Latest episode", longDate(d.last_air_date)],
          ["Seasons", d.number_of_seasons ? `${d.number_of_seasons} · ${d.number_of_episodes ?? "?"} episodes` : ""],
          ["Status", d.status ?? ""],
          ["Network", (d.networks ?? []).slice(0, 2).map((n) => n.name).join(", ")],
          ["Language", lang ?? ""],
        ]
      : [
          ["Directed by", directors.join(", ")],
          ["Written by", writers.slice(0, 3).join(", ")],
          ["Starring", cast.join(", ")],
          ["Released", longDate(d.release_date)],
          ["Runtime", minutes(d.runtime)],
          ["Status", d.status ?? ""],
          ["Studio", (d.production_companies ?? []).slice(0, 2).map((c) => c.name).join(", ")],
          ["Language", lang ?? ""],
          ["Budget", money(d.budget)],
          ["Box office", money(d.revenue)],
        ];
  return (
    <dl className="tv-facts">
      {rows
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <div key={k} className="tv-fact">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
    </dl>
  );
}

function Episodes({ id, d }: { id: number; d: Details }) {
  const seasons = (d.seasons ?? []).filter((s) => s.season_number > 0 && s.episode_count > 0);
  const [season, setSeason] = useState(seasons[0]?.season_number ?? 1);
  const [shown, setShown] = useState(24);
  const key = `${id}:${season}`;
  const [state, setState] = useState<{ key: string; eps: Episode[] | null }>({ key: "", eps: null });
  useEffect(() => {
    let alive = true;
    seasonEpisodes(id, season)
      .then((eps) => alive && setState({ key, eps }))
      .catch(() => alive && setState({ key, eps: [] }));
    return () => {
      alive = false;
    };
  }, [id, season, key]);
  const eps = state.key === key ? state.eps : null;
  if (!seasons.length) return <p className="tv-empty">No episode guide for this show yet.</p>;
  return (
    <div>
      <div className="tv-seasons rail" role="tablist" aria-label="Seasons">
        {seasons.map((s) => (
          <button
            key={s.season_number}
            type="button"
            role="tab"
            aria-selected={s.season_number === season}
            className={`tv-pill${s.season_number === season ? " on" : ""}`}
            data-control=""
            onClick={() => {
              setSeason(s.season_number);
              setShown(24);
            }}
          >
            <span className="press-content">
              {s.name}
              <span className="tv-pill-count">{s.episode_count}</span>
            </span>
          </button>
        ))}
      </div>
      {eps === null ? (
        <Spinner label="Loading episodes…" />
      ) : eps.length ? (
        <ol className="tv-episodes">
          {eps.slice(0, shown).map((e) => {
            const upcoming = isFuture(e.air_date);
            return (
              <li key={e.id} className="tv-episode">
                <div className="tv-still">
                  {e.still_path ? <img src={tmdb(e.still_path, "w300")} alt="" loading="lazy" decoding="async" /> : <span>{e.episode_number}</span>}
                  {upcoming ? <span className="tv-soon">Coming {longDate(e.air_date)}</span> : null}
                </div>
                <div className="min-w-0">
                  <p className="tv-ep-title">
                    <span className="tnum">{e.episode_number}.</span> {e.name}
                  </p>
                  <p className="tv-ep-meta tnum">{[minutes(e.runtime), longDate(e.air_date)].filter(Boolean).join(" · ")}</p>
                  {e.overview ? <p className="tv-ep-desc">{e.overview}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="tv-empty">No episodes listed for this season yet.</p>
      )}
      {eps && eps.length > shown ? (
        <div className="tv-more-eps flex justify-center">
          <button type="button" className="btn btn-secondary btn-sm glow-surface" data-control="" onClick={() => setShown((n) => n + 48)}>
            <span className="press-content">Show more episodes ({eps.length - shown} left)</span>
            <GlowEdge />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Trailers({ videos, onPlay }: { videos: Video[]; onPlay: (v: Video) => void }) {
  return (
    <div className="tv-trailers">
      {videos.map((v) => (
        <button key={v.key} type="button" className="trailer-thumb" data-control="" title={v.name} onClick={() => onPlay(v)}>
          <span className="press-content">
            <img src={`https://i.ytimg.com/vi/${v.key}/mqdefault.jpg`} alt="" loading="lazy" decoding="async" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
            <span className="tt-play" aria-hidden="true">
              <PlayGlyph size={14} />
            </span>
            <span className="tt-name">{v.name}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/** Full movie or episode, streamed through a third-party embed source (no API key, so it runs client-side). */
function WatchPlayer({
  title,
  type,
  id,
  seasons,
  onClose,
}: {
  title: string;
  type: MediaType;
  id: number;
  seasons: SeasonInfo[];
  onClose: () => void;
}) {
  const [sourceIdx, setSourceIdx] = useState(0);
  const [season, setSeason] = useState(seasons[0]?.season_number ?? 1);
  const [episode, setEpisode] = useState(1);
  const [loading, setLoading] = useState(true);
  const source = EMBED_SOURCES[sourceIdx];

  const epKey = `${id}:${season}`;
  const [epState, setEpState] = useState<{ key: string; eps: Episode[] | null }>({ key: "", eps: null });
  useEffect(() => {
    if (type !== "tv") return;
    let alive = true;
    seasonEpisodes(id, season)
      .then((eps) => alive && setEpState({ key: epKey, eps }))
      .catch(() => alive && setEpState({ key: epKey, eps: [] }));
    return () => {
      alive = false;
    };
  }, [id, season, type, epKey]);
  const episodes = epState.key === epKey ? epState.eps : null;
  // The picked episode may not exist in a newly loaded season (e.g. it had fewer episodes): fall back to its first one.
  const effectiveEpisode = episodes?.length ? (episodes.some((x) => x.episode_number === episode) ? episode : episodes[0].episode_number) : episode;

  const src = useMemo(() => embedUrl(source, type, id, season, effectiveEpisode), [source, type, id, season, effectiveEpisode]);

  return (
    <div className="watch-box">
      <div className="watch-bar">
        <p className="watch-title">
          {title}
          {type === "tv" ? <span> · S{season} E{effectiveEpisode}</span> : null}
        </p>
        <button type="button" className="icon-btn close is-modal glow-surface" aria-label="Close player" data-control="" onClick={onClose}>
          <span className="press-content">
            <Icon name="close" size={18} />
          </span>
          <GlowEdge />
        </button>
      </div>

      {type === "tv" ? (
        <div className="watch-episode-bar">
          <div className="watch-select-wrap">
            <select
              className="watch-select"
              aria-label="Season"
              value={season}
              onChange={(e) => {
                setSeason(Number(e.target.value));
                setLoading(true);
              }}
            >
              {(seasons.length ? seasons : [{ season_number: season, name: `Season ${season}`, episode_count: 0 } as SeasonInfo]).map((s) => (
                <option key={s.season_number} value={s.season_number}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="watch-select-wrap">
            <select
              className="watch-select"
              aria-label="Episode"
              value={effectiveEpisode}
              disabled={episodes !== null && episodes.length === 0}
              onChange={(e) => {
                setEpisode(Number(e.target.value));
                setLoading(true);
              }}
            >
              {episodes === null ? (
                <option value={effectiveEpisode}>Loading…</option>
              ) : episodes.length ? (
                episodes.map((e) => (
                  <option key={e.id} value={e.episode_number}>
                    {e.episode_number}. {e.name}
                  </option>
                ))
              ) : (
                <option value={1}>Episode 1</option>
              )}
            </select>
          </div>
        </div>
      ) : null}

      <div className="watch-frame">
        {loading ? <Spinner label={`Loading ${source.name}…`} /> : null}
        <iframe
          key={src}
          src={src}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          onLoad={() => setLoading(false)}
        />
      </div>

      <div className="watch-sources">
        {EMBED_SOURCES.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={`watch-source-btn${i === sourceIdx ? " on" : ""}`}
            data-control=""
            onClick={() => {
              setSourceIdx(i);
              setLoading(true);
            }}
          >
            {s.name}
          </button>
        ))}
      </div>
      <p className="watch-disclaimer">Streamed from a third-party source IceStream doesn&apos;t host. If one mirror won&apos;t load, try another above.</p>
    </div>
  );
}

function Cast({ d }: { d: Details }) {
  const cast = (d.credits?.cast ?? []).slice(0, 18);
  return (
    <ul className="tv-cast">
      {cast.map((c) => (
        <li key={`${c.id}-${c.character}`} className="tv-person">
          <span className="tv-face">
            {c.profile_path ? <img src={tmdb(c.profile_path, "w185")} alt="" loading="lazy" decoding="async" /> : <span>{c.name.slice(0, 1)}</span>}
          </span>
          <span className="tv-person-name">{c.name}</span>
          {c.character ? <span className="tv-person-role">{c.character}</span> : null}
        </li>
      ))}
    </ul>
  );
}

function MoreLikeThis({ items, onOpen }: { items: LiveTitle[]; onOpen: (t: LiveTitle) => void }) {
  return (
    <div className="tv-more">
      {items.map((t) => (
        <button key={`${t.type}:${t.id}`} type="button" className="tv-tile" data-control="none" onClick={() => onOpen(t)}>
          <span className="tv-tile-art">{t.poster ? <img src={tmdb(t.poster, "w342")} alt="" loading="lazy" decoding="async" /> : <span>{t.title}</span>}</span>
          <span className="tv-tile-name">{t.title}</span>
          <span className="tv-tile-meta tnum">{[t.year, t.rating ? `★ ${t.rating}` : ""].filter(Boolean).join(" · ")}</span>
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- view --- */

type Tab = "overview" | "episodes" | "trailers" | "cast" | "more";

function TitleView({
  title,
  extra,
  live,
  canGoBack,
  onBack,
  onClose,
  onPlay,
  onWatch,
  onOpen,
}: {
  title: SheetTitle;
  extra: Extra;
  live: { tmdb: boolean; watchmode: boolean };
  canGoBack: boolean;
  onBack: () => void;
  onClose: () => void;
  onPlay: (v: Video) => void;
  onWatch: () => void;
  onOpen: (t: SheetTitle) => void;
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const isLive = Boolean(title.id && title.type && live.tmdb);
  const d = extra.details;
  const type: MediaType = title.type ?? "movie";
  const cert = title.cert || (d ? certOf(d, type) : "");
  const runtime = title.runtime || (d ? runtimeOf(d, type) : "");
  const meta = [title.year, cert, runtime, isLive ? (type === "tv" ? "Series" : "Movie") : ""].filter(Boolean) as string[];
  const overview = title.overview || d?.overview || "No synopsis has been added for this title yet.";
  const logo = d ? logoOf(d) : null;
  const videos = d ? trailersOf(d) : [];
  const watchNow = extra.sources?.find((s) => s.type === "sub" || s.type === "free");
  const more = d?.recommendations ? titlesOf(d.recommendations, type).slice(0, 18) : [];
  const recent = type === "movie" && releasedWithin(d?.release_date, 120);
  const upcoming = type === "movie" && isFuture(d?.release_date) ? longDate(d?.release_date) : "";
  const art = title.backdrop ?? null;
  const ready = extra.status === "ready" && Boolean(d);

  const tabs: { id: Tab; label: string }[] = isLive
    ? [
        { id: "overview", label: "Overview" },
        ...(type === "tv" && d?.seasons?.some((s) => s.season_number > 0) ? [{ id: "episodes" as Tab, label: "Episodes" }] : []),
        ...(videos.length ? [{ id: "trailers" as Tab, label: "Trailers" }] : []),
        ...(d?.credits?.cast?.length ? [{ id: "cast" as Tab, label: "Cast" }] : []),
        ...(more.length ? [{ id: "more" as Tab, label: "More like this" }] : []),
      ]
    : [];
  const current = tabs.some((t) => t.id === tab) ? tab : "overview";

  return (
    <div className="tv-page">
      <div className="tv-topbar">
        {canGoBack ? (
          <button type="button" className="tv-round glow-surface" aria-label="Back" data-control="" onClick={onBack}>
            <span className="press-content">
              <Icon name="chevronLeft" size={20} />
            </span>
            <GlowEdge />
          </button>
        ) : (
          <span />
        )}
        <button type="button" className="tv-round glow-surface" aria-label="Close" data-control="" onClick={onClose}>
          <span className="press-content">
            <Icon name="close" size={18} />
          </span>
          <GlowEdge />
        </button>
      </div>

      <section className="tv-hero">
        <div className="tv-hero-art" aria-hidden="true">
          {art ? <img src={tmdb(art, "w1280")} alt="" /> : title.poster ? <img src={tmdb(title.poster, "w780")} alt="" className="blurred" /> : null}
        </div>
        <div className="tv-hero-copy">
          <h2 id="title-sheet-heading" className="tv-heading">
            {logo ? <img src={tmdb(logo, "w500")} alt={title.title} className="tv-logo logo-shadow" /> : <span className="tv-wordtitle">{title.title}</span>}
          </h2>
          <p className="tv-meta tnum">
            {title.rating ? (
              <span className="flex items-center gap-2 font-semibold text-ink">
                <TmdbMark height={13} />
                {title.rating}
              </span>
            ) : null}
            {meta.map((m, i) => (
              <span key={m} className="flex items-center gap-x-2.5">
                {i > 0 || title.rating ? (
                  <span className="opacity-40" aria-hidden="true">
                    ·
                  </span>
                ) : null}
                {m === cert ? <span className="chip">{m}</span> : m}
              </span>
            ))}
          </p>
          {d?.genres?.length ? (
            <p className="tv-genres">
              {d.genres.map((g) => (
                <span key={g.id}>{g.name}</span>
              ))}
            </p>
          ) : null}
          <p className="tv-overview">{overview}</p>
          <div className="tv-actions">
            {isLive && title.id ? (
              <button type="button" className="btn btn-primary glow-surface" data-control="" onClick={onWatch}>
                <span className="press-content">
                  <PlayGlyph />
                  Watch Now
                </span>
                <GlowEdge />
              </button>
            ) : null}
            {isLive && (!ready || videos.length) ? (
              <button type="button" className="btn btn-secondary glow-surface" data-control="" disabled={!ready} onClick={() => videos[0] && onPlay(videos[0])}>
                <span className="press-content">
                  <PlayGlyph size={16} />
                  Trailer
                </span>
                <GlowEdge />
              </button>
            ) : null}
            {watchNow?.web_url ? (
              <a href={watchNow.web_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary glow-surface" data-control="">
                <span className="press-content">
                  <span className="tv-dot" style={{ background: BRAND[watchNow.source_id] ?? "var(--theme-c)" }} aria-hidden="true" />
                  Watch on {watchNow.name}
                </span>
                <GlowEdge />
              </a>
            ) : null}
          </div>
          {!isLive ? <p className="tv-note">Trailers and streaming links appear when IceStream is connected to TMDB.</p> : null}
        </div>
      </section>

      {tabs.length > 1 ? (
        <div className="tv-tabs" role="tablist" aria-label="Title sections">
          <div className="tv-tabs-track">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={current === t.id}
                className={`tv-pill${current === t.id ? " on" : ""}`}
                data-control=""
                onClick={() => setTab(t.id)}
              >
                <span className="press-content">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="tv-body">
        {!isLive ? null : extra.status === "loading" ? (
          <Spinner label="Loading details…" />
        ) : extra.status === "error" || !d ? (
          <p className="tv-empty">Couldn&apos;t load the details for this title. Try again in a moment.</p>
        ) : current === "overview" ? (
          <div className="tv-overview-grid">
            <div className="min-w-0">
              {live.watchmode ? (
                <section className="tv-section">
                  <h3 className="tv-label">Where to watch</h3>
                  <WhereToWatch sources={extra.sources} recent={recent} upcoming={upcoming} />
                </section>
              ) : null}
              <section className="tv-section">
                <h3 className="tv-label">Storyline</h3>
                {d.tagline ? <p className="tv-tagline">{d.tagline}</p> : null}
                <p className="tv-story">{d.overview || overview}</p>
              </section>
              {videos.length ? (
                <section className="tv-section">
                  <h3 className="tv-label">Trailers &amp; clips</h3>
                  <Trailers videos={videos.slice(0, 3)} onPlay={onPlay} />
                </section>
              ) : null}
            </div>
            <aside className="tv-aside">
              <h3 className="tv-label">Details</h3>
              <Facts d={d} type={type} />
            </aside>
          </div>
        ) : current === "episodes" && title.id ? (
          <Episodes key={title.id} id={title.id} d={d} />
        ) : current === "trailers" ? (
          <Trailers videos={videos} onPlay={onPlay} />
        ) : current === "cast" ? (
          <Cast d={d} />
        ) : (
          <MoreLikeThis items={more} onOpen={onOpen} />
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- provider --- */

/**
 * Full-screen title page, opened from posters, the hero, search and the
 * header's "Surprise me". With live data it adds trailers, where to watch,
 * episodes, cast and recommendations. "Watch Now" streams the title through
 * an embed player; "Play" (hero, cards) jumps straight into that player.
 */
export function TitleSheetProvider({ children }: { children: ReactNode }) {
  const live = useLive();
  const [stack, setStack] = useState<SheetTitle[]>([]);
  const [playing, setPlaying] = useState<{ video: Video; name: string } | null>(null);
  const [watching, setWatching] = useState(false);
  const trailer = playing?.video ?? null;
  const ref = useRef<HTMLDialogElement>(null);
  const trailerRef = useRef<HTMLDialogElement>(null);
  const watchRef = useRef<HTMLDialogElement>(null);
  const title = stack.at(-1) ?? null;
  const extra = useTitleExtras(title, live);

  const resolve = useCallback((t: SheetTitle): SheetTitle => {
    if (t.id) return t;
    const full = CATALOG.find((c) => c.title === t.title);
    return { ...full, ...t, poster: t.poster ?? full?.poster ?? null, overview: t.overview ?? full?.overview };
  }, []);

  const open = useCallback(
    (t: SheetTitle, opts?: OpenOptions) => {
      const next = resolve(t);
      setStack([next]);
      // "Play" (hero, cards) jumps straight into the embed watch player.
      if (opts?.play && next.id && next.type && live.tmdb) setWatching(true);
    },
    [resolve, live.tmdb],
  );

  const push = useCallback(
    (t: SheetTitle) => {
      setWatching(false);
      setStack((s) => [...s, resolve(t)]);
      ref.current?.scrollTo({ top: 0 });
    },
    [resolve],
  );

  const back = useCallback(() => {
    setWatching(false);
    setStack((s) => s.slice(0, -1));
    ref.current?.scrollTo({ top: 0 });
  }, []);

  const close = useCallback(() => {
    setStack([]);
    setWatching(false);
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
    if (title && !d.open) {
      d.showModal();
      d.scrollTo({ top: 0 });
    }
    if (!title && d.open) d.close();
  }, [title]);

  useEffect(() => {
    const d = trailerRef.current;
    if (!d) return;
    if (trailer && !d.open) d.showModal();
    if (!trailer && d.open) d.close();
  }, [trailer]);

  useEffect(() => {
    const d = watchRef.current;
    if (!d) return;
    if (watching && !d.open) d.showModal();
    if (!watching && d.open) d.close();
  }, [watching]);

  const value = useMemo(() => ({ open, surprise }), [open, surprise]);

  return (
    <SheetCtx.Provider value={value}>
      {children}
      <dialog ref={ref} className="title-view" aria-labelledby="title-sheet-heading" onClose={close}>
        {title ? (
          <TitleView
            key={keyOf(title) || title.title}
            title={title}
            extra={extra}
            live={live}
            canGoBack={stack.length > 1}
            onBack={back}
            onClose={close}
            onPlay={(video) => setPlaying({ video, name: title.title })}
            onWatch={() => setWatching(true)}
            onOpen={push}
          />
        ) : null}
      </dialog>
      <dialog
        ref={watchRef}
        className="watch-dialog"
        aria-label={title ? `Watch ${title.title}` : "Watch"}
        onClose={() => setWatching(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setWatching(false);
        }}
      >
        {watching && title?.id && title.type ? (
          <WatchPlayer title={title.title} type={title.type} id={title.id} seasons={extra.details?.seasons ?? []} onClose={() => setWatching(false)} />
        ) : null}
      </dialog>
      <dialog
        ref={trailerRef}
        className="trailer-dialog"
        aria-label={playing ? `${playing.name}: ${playing.video.name}` : "Trailer"}
        onClose={() => setPlaying(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setPlaying(null);
        }}
      >
        {trailer ? (
          <div className="trailer-box">
            <div className="trailer-bar">
              <p className="trailer-title">
                {playing?.name} <span>· {trailer.name}</span>
              </p>
              <button type="button" className="icon-btn close is-modal glow-surface" aria-label="Close trailer" data-control="" onClick={() => setPlaying(null)}>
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
