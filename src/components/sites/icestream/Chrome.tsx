"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FooterEaves } from "./Garland";
import { FooterIce } from "./Icicles";
import { useLive } from "./live-context";
import { useSeason } from "./season-store";
import { SeasonGlyph, SeasonPicker, TabFrost } from "./SeasonUI";
import { Icon } from "./Icon";
import type { IconName } from "./icon-paths";
import { IceStreamMark, WORDMARK } from "./Logo";

/* ------------------------------------------------------------- footer --- */

const FOOTER_COLS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Browse",
    links: [
      { href: "/movies", label: "Movies" },
      { href: "/shows", label: "Shows" },
      { href: "/anime", label: "Anime" },
      { href: "/browse/top-10", label: "Top 10 today" },
    ],
  },
  {
    title: "Together",
    links: [
      { href: "/watch-party", label: "Watch Party" },
      { href: "/library", label: "Library" },
      { href: "/apps", label: "IceStream Apps" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/account", label: "Sign in" },
      { href: "/settings", label: "Settings" },
    ],
  },
];

export function SiteFooter() {
  const season = useSeason();
  const live = useLive();
  return (
    <footer className="site-footer relative mt-20 pt-16 border-t border-line px-(--gutter) pb-10">
      {season.id === "christmas" ? <FooterEaves /> : season.frost ? <FooterIce /> : null}
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="flex items-center gap-2.5 text-ink">
            <IceStreamMark size={24} />
            <span className="wordmark">{WORDMARK}</span>
          </div>
          <p className="footer-tag">Find something worth watching, whatever the season.</p>
          <p className="footer-season pill">
            <SeasonGlyph id={season.id} size={14} />
            Now showing: {season.label}
          </p>
        </div>
        {FOOTER_COLS.map((col) => (
          <nav key={col.title} className="footer-col" aria-label={col.title}>
            <h3>{col.title}</h3>
            <ul>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="footer-base">
        <p>
          Artwork and ratings from{" "}
          <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" data-control="none">
            TMDB
          </a>
          . Not endorsed or certified by TMDB.
          {live.watchmode ? (
            <>
              {" "}Streaming availability from{" "}
              <a href="https://www.watchmode.com/" target="_blank" rel="noopener noreferrer" data-control="none">
                Watchmode
              </a>
              .
            </>
          ) : null}
        </p>
        <p>© {new Date().getFullYear()} IceStream</p>
      </div>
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
          <SeasonPicker className="is-tabs" />
        </div>
      ) : null}
      <nav className="tab-bar themed-static is-tabs" aria-label="Sections">
        <TabFrost />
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
