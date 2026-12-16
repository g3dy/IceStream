import type { Metadata } from "next";
import Link from "next/link";
import { BrowseGrid } from "@/components/sites/icestream/BrowseGrid";
import { LIST_ROUTES, LISTS, listForSlug } from "@/components/sites/icestream/live";
import { liveStatus } from "@/components/sites/icestream/live-status";

const TITLES: Record<string, string> = {
  movies: "Movies",
  shows: "Shows",
  anime: "Anime",
  library: "Library",
  "watch-party": "Watch Party",
  account: "Sign in",
  settings: "Settings",
  apps: "IceStream Apps",
  browse: "Browse",
};

function titleFor(slug: string[]) {
  const list = listForSlug(slug);
  if (list) return LISTS[list].title;
  if (slug[0] === "browse" && slug[1]) return slug[1].split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return TITLES[slug[0]] ?? "Not found";
}

/** Known sections and lists, pre-rendered (and required for the static preview export). */
export function generateStaticParams() {
  const sections = Object.keys(TITLES)
    .filter((k) => !["browse", "movies", "shows", "anime"].includes(k))
    .map((k) => [k]);
  return [...sections, ...LIST_ROUTES].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${titleFor(slug)} · IceStream` };
}

/** Lists (Movies, Shows, Anime, See all, genres, services) when live data is on; other sections aren't built yet. */
export default async function SectionPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const list = listForSlug(slug);
  if (list && liveStatus().tmdb) return <BrowseGrid key={list} list={list} />;
  return (
    <section className="soon">
      <h1 className="text-title text-ink">{titleFor(slug)}</h1>
      <p className="mt-4 max-w-[44ch] text-[16px] leading-[1.6] text-ink-2">
        {list
          ? "This list needs live data. Add a TMDB key to .env.local to turn it on; the home page has the sample catalog in the meantime."
          : "This part of IceStream isn't built yet. The home page has the full catalog in the meantime."}
      </p>
      <Link href="/" className="btn btn-primary mt-7" data-control="">
        <span className="press-content">Back to Home</span>
      </Link>
    </section>
  );
}
