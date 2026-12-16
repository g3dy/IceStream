"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FooterEaves } from "./Garland";
import { FooterIce } from "./Icicles";
import { useSiteStyle } from "./site-style";
import { StyleSwitch } from "./StyleSwitch";
import { Icon } from "./Icon";
import type { IconName } from "./icon-paths";
import { IceStreamMark, WORDMARK } from "./Logo";

/* ------------------------------------------------------------- footer --- */

export function SiteFooter() {
  const look = useSiteStyle();
  return (
    <footer className="relative mt-20 pt-16 border-t border-line px-(--gutter) pb-10">
      {look === "classic" ? <FooterEaves /> : <FooterIce />}
      <div className="flex items-center gap-2.5 text-ink">
        <IceStreamMark size={24} />
        <span className="wordmark">{WORDMARK}</span>
      </div>
      <p className="mt-5 max-w-2xl text-[13.5px] leading-relaxed text-ink-3">
        Artwork and ratings from{" "}
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer"
          data-control="none"
          className="underline decoration-line underline-offset-2 transition-colors duration-150 hover:text-ink"
        >
          TMDB
        </a>
        . Not endorsed or certified by TMDB.
      </p>
      <p className="mt-5 max-w-3xl text-[12.5px] leading-relaxed text-ink-3">
        trending movies, top 10 today, new tv shows, airing now, anime this season, acclaimed films, critically acclaimed series, streaming guide, watch parties
      </p>
    </footer>
  );
}

/* ------------------------------------------------------------ tab bar --- */

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/movies", label: "Movies", icon: "movies" },
  { href: "/shows", label: "Shows", icon: "shows" },
  { href: "/anime", label: "Anime", icon: "sparkle" },
];

const SHEET: { href: string; label: string; icon: IconName }[] = [
  { href: "/account", label: "Sign in", icon: "user" },
  { href: "/library", label: "Library", icon: "library" },
  { href: "/watch-party", label: "Watch Party", icon: "party" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

/** Mobile (≤767px) floating tab bar with an account sheet. */
export function TabBar() {
  const pathname = usePathname();
  const [sheet, setSheet] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sheet) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setSheet(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [sheet]);

  return (
    <div className="tab-root is-tabs" ref={root}>
      {sheet ? (
        <div id="tab-sheet" className="sheet themed-static is-tabs" role="menu">
          <div className="who is-tabs">
            <span className="avatar is-header" aria-hidden="true">
              I
            </span>
            <span className="who-text is-tabs">
              <span className="who-name is-tabs">Guest</span>
              <span className="who-user is-tabs">Not signed in</span>
            </span>
          </div>
          <div className="rows is-tabs">
            {SHEET.map((r) => (
              <Link key={r.href} href={r.href} role="menuitem" className="row is-tabs" onClick={() => setSheet(false)}>
                <Icon name={r.icon} />
                <span className="row-label is-tabs">{r.label}</span>
              </Link>
            ))}
          </div>
          <StyleSwitch className="is-tabs" />
        </div>
      ) : null}
      <nav className="tab-bar themed-static is-tabs" aria-label="Sections">
        {TABS.map((t) => {
          const on = t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} className={`tab is-tabs${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>
              <span className="tab-icon is-tabs">
                <Icon name={t.icon} size={22} />
              </span>
              <span className="tab-label is-tabs" aria-hidden="true">
                {t.label}
              </span>
            </Link>
          );
        })}
        <button type="button" className="tab is-tabs" aria-label="Search" onClick={() => window.dispatchEvent(new Event("icestream:search"))}>
          <span className="tab-icon is-tabs">
            <Icon name="search" size={22} />
          </span>
          <span className="tab-label is-tabs" aria-hidden="true">
            Search
          </span>
        </button>
        <button type="button" className={`tab is-tabs${sheet ? " on" : ""}`} aria-label="Account" aria-expanded={sheet} aria-controls="tab-sheet" onClick={() => setSheet((s) => !s)}>
          <span className="tab-icon is-tabs">
            <Icon name="user" size={22} />
          </span>
          <span className="tab-label is-tabs" aria-hidden="true">
            Account
          </span>
        </button>
      </nav>
    </div>
  );
}
