"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CatalogRow, RowStack, ServiceRail } from "./Catalog";
import { Hero, type HeroSlide } from "./Hero";
import { Icon } from "./Icon";
import { certOf, details, GENRES, genreSlug, LISTS, logoOf, runtimeOf, type LiveTitle } from "./live";
import { useList } from "./live-context";
import { SeasonBanner } from "./SeasonUI";

/** Featured carousel from this week's trending films, with each film's logo, age rating and runtime. */
function LiveHero() {
  const trending = useList("trending-week", "backdrop");
  const [slides, setSlides] = useState<HeroSlide[] | null>(null);

  useEffect(() => {
    if (trending.status !== "ready") return;
    let alive = true;
    const picks = trending.items.slice(0, 7);
    Promise.allSettled(picks.map((t) => details(t.id, t.type))).then((all) => {
      if (!alive) return;
      setSlides(
        picks.map((t, i) => {
          const d = all[i].status === "fulfilled" ? all[i].value : null;
          return {
            id: String(t.id),
            title: t.title,
            logo: d ? logoOf(d) ?? "" : "",
            backdrop: t.backdrop ?? "",
            rating: t.rating ?? "",
            year: t.year,
            cert: d ? certOf(d, t.type) : "",
            runtime: d ? runtimeOf(d, t.type) : "",
            overview: t.overview,
            item: t,
          };
        }),
      );
    });
    return () => {
      alive = false;
    };
  }, [trending.status, trending.items]);

  return <Hero key={slides ? "live" : "loading"} slides={slides ?? []} />;
}

function LiveRow({ list, ranked = false, wide = false, badgeFirst = 0, limit = 20, more = true, eager = false }: { list: string; ranked?: boolean; wide?: boolean; badgeFirst?: number; limit?: number; more?: boolean; eager?: boolean }) {
  const { items, status } = useList(list, wide ? "backdrop" : "poster");
  const def = LISTS[list];
  const shown: LiveTitle[] = items.slice(0, limit);
  return (
    <CatalogRow
      rail={{ title: def.title, more: more ? `/browse/${list}` : null, ranked, picker: false, items: shown }}
      loading={status === "loading"}
      wide={wide}
      badgeFirst={badgeFirst}
      eager={eager}
    />
  );
}

/** Genre chips (CineVault's genre pills); each opens a full grid for the genre. */
export function GenreRail() {
  return (
    <section className="py-5" aria-labelledby="genres-heading">
      <h2 id="genres-heading" className="text-section mb-3 px-(--gutter) text-ink">
        Browse by genre
      </h2>
      <div className="genre-rail rail px-(--gutter)">
        {GENRES.map((g) => (
          <Link key={g.id} href={`/browse/${genreSlug(g)}`} className="genre-chip glow-surface" data-control="">
            <span className="press-content">{g.name}</span>
          </Link>
        ))}
        <Link href="/movies" className="genre-chip all glow-surface" data-control="">
          <span className="press-content">
            All movies <Icon name="arrowRight" size={14} />
          </span>
        </Link>
      </div>
    </section>
  );
}

/** Home page with live TMDB rows. */
export function LiveHome() {
  return (
    <>
      <LiveHero />
      <RowStack>
        <LiveRow list="top-10" ranked limit={10} more={false} eager />
        <ServiceRail />
        <SeasonBanner />
        <GenreRail />
        <LiveRow list="netflix-originals" wide badgeFirst={3} />
        <LiveRow list="trending-week" />
        <LiveRow list="top-rated" />
        <LiveRow list="in-theatres" />
        <LiveRow list="airing-now" />
        <LiveRow list="acclaimed-series" />
        <LiveRow list="anime-trending" />
        <LiveRow list="upcoming" />
      </RowStack>
    </>
  );
}
