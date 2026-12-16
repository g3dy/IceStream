import type { Metadata } from "next";
import Link from "next/link";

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
  if (slug[0] === "browse" && slug[1]) return slug[1].split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return TITLES[slug[0]] ?? "Not found";
}

/** Known sections, pre-rendered (and required for the static preview export). */
export function generateStaticParams() {
  return [...Object.keys(TITLES).filter((k) => k !== "browse").map((k) => ({ slug: [k] })), { slug: ["browse", "top-10"] }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${titleFor(slug)} · IceStream` };
}

/** Sections linked from the home page that this build doesn't include yet. */
export default async function SectionPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  return (
    <section className="soon">
      <h1 className="text-title text-ink">{titleFor(slug)}</h1>
      <p className="mt-4 max-w-[44ch] text-[16px] leading-[1.6] text-ink-2">This part of IceStream isn&apos;t built yet. The home page has the full catalog in the meantime.</p>
      <Link href="/" className="btn btn-primary mt-7" data-control="">
        <span className="press-content">Back to Home</span>
      </Link>
    </section>
  );
}
