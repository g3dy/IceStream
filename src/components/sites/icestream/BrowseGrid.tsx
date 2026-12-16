"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CatalogCard } from "./Catalog";
import { Icon } from "./Icon";
import { GlowEdge } from "./InteractionLayer";
import { api, LISTS, titlesOf, type LiveTitle, type TmdbPage } from "./live";

/** A full list as a poster grid with "Load more" (CineVault's See All / genre view). */
export function BrowseGrid({ list }: { list: string }) {
  const def = LISTS[list];
  const [items, setItems] = useState<LiveTitle[]>([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(1);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const busy = useRef(false);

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
  return (
    <section className="browse-page px-(--gutter) pb-16">
      <div className="browse-head">
        <Link href="/" className="btn btn-secondary btn-sm glow-surface" data-control="">
          <span className="press-content">
            <Icon name="chevronLeft" size={16} /> Home
          </span>
          <GlowEdge />
        </Link>
        <h1 className="text-title text-ink">{def.title}</h1>
      </div>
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
    </section>
  );
}
