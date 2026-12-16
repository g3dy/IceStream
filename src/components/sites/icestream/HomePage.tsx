"use client";

import { CatalogRow, RowStack, ServiceRail } from "./Catalog";
import { RAILS } from "./data";
import { Hero } from "./Hero";
import { useLive } from "./live-context";
import { LiveHome } from "./LiveHome";
import { SeasonBanner } from "./SeasonUI";

/** Home: live TMDB rows when the server has a TMDB key, otherwise the built-in sample catalog. */
export function HomePage() {
  const live = useLive();
  if (live.tmdb) return <LiveHome />;
  const [top10, ...rest] = RAILS;
  return (
    <>
      <Hero />
      <RowStack>
        <CatalogRow rail={top10} eager />
        <ServiceRail />
        <SeasonBanner />
        {rest.map((rail, i) => (
          <CatalogRow key={rail.title} rail={rail} eager={i === 0} />
        ))}
      </RowStack>
    </>
  );
}
