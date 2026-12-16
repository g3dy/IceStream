"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CatalogCard } from "./Catalog";
import { Icon } from "./Icon";
import { GlowEdge } from "./InteractionLayer";
import { tmdb } from "./data";
import { api, GENRES, genreSlug, LISTS, PROVIDERS, titlesOf, type LiveTitle, type TmdbPage } from "./live";

function eyebrowOf(list: string): string {
  if (list.startsWith("genre-")) return "Genre";
  if (PROVIDERS[list]) return "Streaming on";
  if (["movies", "shows", "anime"].includes(list)) return "Browse";
  return "Collection";
}

/** A full list as a poster grid with "Load more" (CineVault's See All / genre view). */
export function BrowseGrid({ list }: { list: string }) {
  const def = LISTS[list];
  const [items, setItems] = useState<LiveTitle[]>([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(1);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const busy = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const genreRail = useRef<HTMLElement>(null);

  // Bring the current genre's chip into view in the scrolling rail.
  useEffect(() => {
    const rail = genreRail.current;
    const on = rail?.querySelector<HTMLElement>(".on");
    if (!rail || !on) return;
    const r = rail.getBoundingClientRect();
    const c = on.getBoundingClientRect();
    rail.scrollLeft += c.left - r.left - (r.width - c.width) / 2;
  }, []);

  const load = useCallback(
    async (next: number) => {
      if (busy.current) return;
      busy.current = true;
      setStatus("loading");
      try {
        const res = await api<TmdbPage>("tmdb", def.path(next));
        setItems((prev) => {
          const seen = new Set(prev.map((t) => `${t.type}:${t.id}`));
          return [...prev, ...titlesOf(res, def.type).filter((t) => !seen.has(`${t.type}:${t.id}`))];
        });
        setPage(next);
        setTotal(Math.min(res.total_pages ?? 1, 500));
        setStatus("idle");
      } catch {
        setStatus("error");
      } finally {
        busy.current = false;
      }
    },
    [def],
  );

  useEffect(() => {
    let alive = true;
    api<TmdbPage>("tmdb", def.path(1))
      .then((res) => {
        if (!alive) return;
        setItems(titlesOf(res, def.type));
        setPage(1);
        setTotal(Math.min(res.total_pages ?? 1, 500));
        setStatus("idle");
      })
      .catch(() => alive && setStatus("error"));
    return () => {
      alive = false;
    };
  }, [def]);

  const more = page < total;

  // Keep filling the grid as the visitor nears the end (the button stays as a fallback).
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !more || status !== "idle") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) void load(page + 1);
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [more, status, page, load]);

  const art = items.find((t) => t.backdrop)?.backdrop;
  const isGenre = list.startsWith("genre-");
  return (
    <section className="browse-page pb-16">
      <header className="browse-banner px-(--gutter)">
        <div className="browse-banner-art" aria-hidden="true">
          {art ? <img key={art} src={tmdb(art, "w1280")} alt="" /> : null}
        </div>
        <Link href="/" className="browse-back glow-surface" data-control="" aria-label="Back to home">
          <span className="press-content">
            <Icon name="chevronLeft" size={16} /> Home
          </span>
          <GlowEdge />
        </Link>
        <p className="browse-eyebrow">{eyebrowOf(list)}</p>
        <h1 className="browse-title">{def.title}</h1>
        <p className="browse-sub tnum">{items.length ? `${items.length} titles loaded${more ? " · scroll for more" : ""}` : "Loading titles…"}</p>
      </header>
      {isGenre ? (
        <nav ref={genreRail} className="genre-rail rail browse-genres px-(--gutter)" aria-label="Other genres">
          {GENRES.map((g) => {
            const slug = genreSlug(g);
            return (
              <Link
                key={g.id}
                href={`/browse/${slug}`}
                className={`genre-chip glow-surface${slug === list ? " on" : ""}`}
                aria-current={slug === list ? "page" : undefined}
                data-control=""
              >
                <span className="press-content">{g.name}</span>
              </Link>
            );
          })}
        </nav>
      ) : null}
      <div className="px-(--gutter)">
        <div className="browse-grid">
          {items.map((t, i) => (
            <CatalogCard key={`${t.type}:${t.id}`} item={t} eager={i < 12} />
          ))}
          {status === "loading"
            ? Array.from({ length: items.length ? 6 : 18 }, (_, i) => (
                <div key={`sk-${i}`} aria-hidden="true">
                  <div className="shimmer-sweep live rounded-(--r-sm)" style={{ aspectRatio: "2 / 3" }} />
                  <div className="shimmer-sweep live mt-3 h-3.5 w-3/4 rounded-full" />
                </div>
              ))
            : null}
        </div>
        <div ref={sentinel} aria-hidden="true" />
        {status === "error" ? (
          <p className="mt-10 text-center text-[15px] text-ink-3">
            This list didn&apos;t load.{" "}
            <button type="button" className="underline" onClick={() => void load(page + 1)}>
              Try again
            </button>
          </p>
        ) : null}
        {status === "idle" && !items.length ? <p className="mt-10 text-center text-[15px] text-ink-3">Nothing here yet.</p> : null}
        {status === "idle" && items.length ? (
          <div className="mt-10 flex justify-center">
            <button type="button" className="btn btn-secondary glow-surface" data-control="" disabled={!more} onClick={() => void load(page + 1)}>
              <span className="press-content">{more ? "Load more" : "That's everything"}</span>
              <GlowEdge />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
