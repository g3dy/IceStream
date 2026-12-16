import { CatalogRow, RowStack, ServiceRail } from "./Catalog";
import { RAILS } from "./data";
import { Hero } from "./Hero";
import { SeasonBanner } from "./SeasonUI";

/** Home: featured carousel, Top 10, services, then the catalog rails. */
export function HomePage() {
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
