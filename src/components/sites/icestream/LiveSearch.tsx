"use client";

import { useEffect, useState } from "react";
import { tmdb } from "./data";
import { GlowEdge } from "./InteractionLayer";
import { api, titlesOf, toTitle, type LiveTitle, type TmdbPage } from "./live";

type Filter = "movie" | "tv" | "all" | "anime" | "person";
type Hit = LiveTitle & { via?: string };

const EN = "language=en-US&include_adult=false";

function endpoint(filter: Filter, q: string, page: number) {
  const query = encodeURIComponent(q);
  if (filter === "movie") return `/search/movie?query=${query}&${EN}&page=${page}`;
  if (filter === "tv" || filter === "anime") return `/search/tv?query=${query}&${EN}&page=${page}`;
  if (filter === "person") return `/search/person?query=${query}&${EN}&page=${page}`;
  return `/search/multi?query=${query}&${EN}&page=${page}`;
}

function hitsOf(res: TmdbPage, filter: Filter): Hit[] {
  if (filter === "person") {
    // People are shown through the titles they are known for.
    const out: Hit[] = [];
    for (const p of res.results ?? []) {
      for (const k of p.known_for ?? []) {
        const t = toTitle(k, k.media_type === "tv" ? "tv" : "movie");
        if (t.poster) out.push({ ...t, via: p.name });
      }
    }
    return out;
  }
  const type = filter === "tv" || filter === "anime" ? "tv" : "movie";
  const titles = titlesOf(res, type);
  if (filter !== "anime") return titles;
  const raw = new Map((res.results ?? []).map((m) => [m.id, m]));
  return titles.filter((t) => t.genreIds.includes(16) && raw.get(t.id)?.original_language === "ja");
}

/** Search results from TMDB (live mode), debounced, with "Load more". */
export function LiveSearchResults({ query, filter, onPick }: { query: string; filter: Filter; onPick: (t: LiveTitle) => void }) {
  const q = query.trim();
  const key = `${filter}|${q}`;
  const [state, setState] = useState<{ key: string; hits: Hit[]; page: number; total: number; status: "loading" | "idle" | "error" }>({ key: "", hits: [], page: 0, total: 0, status: "idle" });
  const [want, setWant] = useState({ key: "", page: 1 });
  const page = want.key === key ? want.page : 1;

  useEffect(() => {
    if (!q) return;
    let alive = true;
    const timer = window.setTimeout(
      () => {
        setState((s) => (s.key === key ? { ...s, status: "loading" } : { key, hits: [], page: 0, total: 0, status: "loading" }));
        api<TmdbPage>("tmdb", endpoint(filter, q, page))
          .then((res) => {
            if (!alive) return;
            setState((s) => {
              const prev = s.key === key && page > 1 ? s.hits : [];
              const seen = new Set(prev.map((h) => `${h.type}:${h.id}`));
              const fresh = hitsOf(res, filter).filter((h) => {
                const id = `${h.type}:${h.id}`;
                if (seen.has(id)) return false;
                seen.add(id);
                return true;
              });
              return { key, hits: [...prev, ...fresh], page, total: res.total_pages ?? 1, status: "idle" };
            });
          })
          .catch(() => alive && setState((s) => ({ ...s, key, status: "error" })));
      },
      page > 1 ? 0 : 280,
    );
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [key, q, filter, page]);

  if (!q) {
    return <p className="mt-24 text-center text-[15px] text-ink-3">Start typing to search movies, shows, anime or people.</p>;
  }
  const current = state.key === key ? state : { hits: [] as Hit[], page: 0, total: 0, status: "loading" as const };
  if (current.status === "error" && !current.hits.length) {
    return <p className="mt-24 text-center text-[15px] text-ink-3">Search isn&apos;t responding right now. Try again in a moment.</p>;
  }
  if (current.status === "idle" && !current.hits.length) {
    return (
      <div className="mt-24 flex flex-col items-center gap-2 text-center">
        <p className="text-[17px] font-[620] text-ink-2">No results for “{q}”</p>
        <p className="text-[14px] text-ink-3">Try another title or switch the filter above.</p>
      </div>
    );
  }
  return (
    <>
      <div className="mx-auto mt-8 grid max-w-[1200px] grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
        {current.hits.map((t) => (
          <button key={`${t.type}:${t.id}`} type="button" className="group text-left" data-control="none" onClick={() => onPick(t)}>
            <div className="relative overflow-hidden rounded-(--r-sm) bg-surface-2 shadow-[inset_0_0_0_1px_#ffffff12]" style={{ aspectRatio: "2 / 3" }}>
              {t.poster ? <img src={tmdb(t.poster, "w342")} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" /> : null}
              <span className="search-kind">{t.type === "tv" ? "TV" : "Movie"}</span>
            </div>
            <p className="mt-2 truncate text-[14px] font-[560] text-ink-2">{t.title}</p>
            <p className="tnum mt-1 truncate text-[12.5px] text-ink-3">{[t.year, t.rating ? `★ ${t.rating}` : "", t.via ? `with ${t.via}` : ""].filter(Boolean).join(" · ")}</p>
          </button>
        ))}
        {current.status === "loading"
          ? Array.from({ length: current.hits.length ? 6 : 12 }, (_, i) => (
              <div key={`sk-${i}`} aria-hidden="true">
                <div className="shimmer-sweep live rounded-(--r-sm)" style={{ aspectRatio: "2 / 3" }} />
                <div className="shimmer-sweep live mt-2 h-3.5 w-3/4 rounded-full" />
              </div>
            ))
          : null}
      </div>
      {current.status === "idle" && current.page < current.total ? (
        <div className="mt-10 flex justify-center">
          <button type="button" className="btn btn-secondary glow-surface" data-control="" onClick={() => setWant({ key, page: current.page + 1 })}>
            <span className="press-content">Load more results</span>
            <GlowEdge />
          </button>
        </div>
      ) : null}
    </>
  );
}
