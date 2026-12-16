"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { RAILS, tmdb } from "./data";
import { Icon } from "./Icon";
import type { IconName } from "./icon-paths";
import { GlowEdge } from "./InteractionLayer";
import { IceStreamMark, WORDMARK } from "./Logo";
import { SeasonPicker } from "./SeasonUI";
import { useAnnouncement } from "./Announcement";
import { CATALOG, useTitleSheet, type SheetTitle } from "./TitleSheet";
import { useLive } from "./live-context";
import { LiveSearchResults } from "./LiveSearch";

export const NAV: { href: string; label: string; cls?: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/movies", label: "Movies", cls: "nav-movies", icon: "movies" },
  { href: "/shows", label: "Shows", cls: "nav-shows", icon: "shows" },
  { href: "/anime", label: "Anime", icon: "sparkle" },
  { href: "/library", label: "Library", cls: "nav-library", icon: "library" },
  { href: "/watch-party", label: "Watch Party", cls: "nav-party", icon: "party" },
];

/* ------------------------------------------------------------ segmented --- */

type Ind = { x: number; w: number; h: number; ready: boolean; visible: boolean };

/**
 * Sliding pill behind the current section: two round caps and a scaled bar,
 * moved with translate/scale so the transition stays on the compositor.
 */
function useSegIndicator(group: React.RefObject<HTMLDivElement | null>, activeKey: string | null) {
  const [ind, setInd] = useState<Ind>({ x: 0, w: 0, h: 40, ready: false, visible: false });

  useEffect(() => {
    const g = group.current;
    if (!g) return;
    const measure = () => {
      const el = activeKey ? g.querySelector<HTMLElement>(`[data-seg="${CSS.escape(activeKey)}"]`) : null;
      if (!el || el.offsetParent === null) {
        setInd((p) => ({ ...p, visible: false }));
        return;
      }
      const gr = g.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(g).paddingLeft || "0");
      // `ready` turns on after the first visible placement so the pill only animates between sections.
      setInd((p) => ({ x: r.left - gr.left - pad, w: r.width, h: r.height, visible: true, ready: p.visible }));
    };
    // ResizeObserver reports once on observe, which also covers the initial placement.
    const ro = new ResizeObserver(measure);
    ro.observe(g);
    for (const child of g.querySelectorAll("[data-seg]")) ro.observe(child);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [group, activeKey]);
  return ind;
}

function SegIndicator({ ind }: { ind: Ind }) {
  const bar = Math.max(0, ind.w - ind.h);
  return (
    <span className={`ind is-seg${ind.visible ? "" : " off"}`} aria-hidden="true">
      <span className="ind-cap is-seg" style={{ translate: `${ind.x}px 0` }} />{" "}
      <span className="ind-bar is-seg" style={{ translate: `${ind.x}px`, scale: `${bar} 1` }} />{" "}
      <span className="ind-cap is-seg" style={{ translate: `${ind.x + bar}px` }} />
    </span>
  );
}

function SectionNav({ pathname }: { pathname: string }) {
  const group = useRef<HTMLDivElement>(null);
  const active = NAV.find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)))?.href ?? null;
  const ind = useSegIndicator(group, active);
  return (
    <div className="seg-root sm is-seg" style={{ "--n": NAV.length } as CSSProperties}>
      <div
        ref={group}
        className={`seg-group is-seg${ind.ready ? " ready" : ""}`}
        style={{ "--seg-x": `${ind.x}px`, "--seg-w": `${ind.w}px` } as CSSProperties}
      >
        <SegIndicator ind={ind} />
        {NAV.map((n) => {
          const on = n.href === active;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`seg ${n.cls ?? ""} is-seg${on ? " on" : ""}`}
              aria-current={on ? "page" : undefined}
              data-seg={n.href}
              data-control=""
              data-glow="none"
            >
              <span className="press-content is-seg">{n.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- search --- */

const TV_RAILS = new Set(["Currently Airing", "Critically Acclaimed Series", "Rotten Tomatoes Best TV of 2026", "Rotten Tomatoes Most popular TV"]);
const ANIME_RAILS = new Set(["Trending Now"]);
const KIND = (() => {
  const m = new Map<string, "tv" | "anime">();
  for (const r of RAILS) for (const t of r.items) {
    if (ANIME_RAILS.has(r.title)) m.set(t.title, "anime");
    else if (TV_RAILS.has(r.title) && !m.has(t.title)) m.set(t.title, "tv");
  }
  return m;
})();

const FILTERS = [
  { key: "movie", label: "Movies" },
  { key: "tv", label: "TV" },
  { key: "all", label: "All" },
  { key: "anime", label: "Anime" },
  { key: "person", label: "People" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

function SearchFilters({ value, onChange }: { value: FilterKey; onChange: (k: FilterKey) => void }) {
  const group = useRef<HTMLDivElement>(null);
  const ind = useSegIndicator(group, value);
  return (
    <div className="seg-root is-seg" style={{ "--n": FILTERS.length } as CSSProperties} role="radiogroup" aria-label="Search type">
      <div
        ref={group}
        className={`seg-group glass themed-static is-seg${ind.ready ? " ready" : ""}`}
        style={{ "--seg-x": `${ind.x}px`, "--seg-w": `${ind.w}px` } as CSSProperties}
      >
        <SegIndicator ind={ind} />
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            role="radio"
            aria-checked={value === f.key}
            className={`seg is-seg${value === f.key ? " on" : ""}`}
            data-seg={f.key}
            data-control=""
            onClick={() => onChange(f.key)}
          >
            <span className="press-content is-seg">{f.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function SearchResults({ query, filter, onPick }: { query: string; filter: FilterKey; onPick: (t: SheetTitle) => void }) {
  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q || filter === "person") return [];
    return CATALOG.filter((t) => {
      if (!t.title.toLowerCase().includes(q)) return false;
      const kind = KIND.get(t.title) ?? "movie";
      return filter === "all" || filter === kind;
    }).slice(0, 36);
  }, [q, filter]);

  if (!q) {
    return <p className="mt-24 text-center text-[15px] text-ink-3">Start typing to search movies, shows, anime or people.</p>;
  }
  if (!results.length) {
    return (
      <div className="mt-24 flex flex-col items-center gap-2 text-center">
        <p className="text-[17px] font-[620] text-ink-2">No results for “{query.trim()}”</p>
        <p className="text-[14px] text-ink-3">Try another title or switch the filter above.</p>
      </div>
    );
  }
  return (
    <div className="mx-auto mt-8 grid max-w-[1200px] grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {results.map((t) => (
        <button key={t.title} type="button" className="group text-left" data-control="none" onClick={() => onPick(t)}>
          <div className="relative overflow-hidden rounded-(--r-sm) bg-surface-2 shadow-[inset_0_0_0_1px_#ffffff12]" style={{ aspectRatio: "2 / 3" }}>
            {t.poster ? (
              <img src={tmdb(t.poster, "w342")} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center p-3 text-center text-[13px] font-medium text-ink-3">{t.title}</span>
            )}
          </div>
          <p className="mt-2 truncate text-[14px] font-[560] text-ink-2">{t.title}</p>
          <p className="tnum mt-1 text-[12.5px] text-ink-3">{t.year}</p>
        </button>
      ))}
    </div>
  );
}

/* --------------------------------------------------------- dropdown/menu --- */

const MENU: { href: string; label: string; icon: IconName; cls?: string }[] = [
  { href: "/account", label: "Sign in", icon: "user" },
  { href: "/settings", label: "Settings", icon: "settings" },
  { href: "/movies", label: "Movies", icon: "movies", cls: "menu-movies" },
  { href: "/shows", label: "Shows", icon: "shows", cls: "menu-shows" },
  { href: "/library", label: "Library", icon: "library", cls: "menu-library" },
  { href: "/watch-party", label: "Watch Party", icon: "party", cls: "menu-party" },
];

function AccountMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="account-slot account-wide is-header" ref={root}>
      <div
        className="dropdown-anchor relative inline-block align-top ml-auto justify-self-end text-right shrink-0 is-dd"
        style={{ height: "40px", "--dd-size": "40px" } as CSSProperties}
      >
        <div className={`dropdown-grid relative inline-grid select-none is-dd${open ? " open" : ""}`} style={{ gridTemplateRows: `40px ${open ? "1fr" : "0fr"}`, right: 0 }}>
          <div className="dropdown-surface themed-static is-dd glow-surface" aria-hidden="true" style={{ "--glow-depth": 0.65 } as CSSProperties}>
            <GlowEdge />
          </div>
          <button
            id="dd-btn-account"
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls="dd-panel-account"
            className="dropdown-btn mode-text is-dd glow-surface"
            data-control=""
            onClick={() => setOpen((o) => !o)}
          >
            <span className="press-content press-content-start h-full w-full is-dd">
              <span className="flex h-full w-full items-center gap-2.5 pr-2.5 pl-[4px] text-left">
                <span className="avatar is-header" aria-hidden="true">
                  I
                </span>
                <span className="max-w-[150px] truncate text-[14px] font-[560] text-ink">Guest</span>
                <Icon name="chevronDown" size={15} className={`ml-auto shrink-0 text-ink-3 transition-transform duration-200${open ? " rotate-180" : ""}`} />
              </span>
            </span>
          </button>
          <div className="dropdown-panel-wrapper min-h-0 overflow-hidden is-dd" style={{ gridRow: 2, gridColumn: 1 }} inert={!open}>
            <div id="dd-panel-account" role="menu" tabIndex={-1} aria-orientation="vertical" aria-labelledby="dd-btn-account" className="dropdown-panel w-full flex flex-col mode-text is-dd">
              {MENU.map((m) => (
                <Link
                  key={m.href + m.label}
                  href={m.href}
                  role="menuitem"
                  className={`dropdown-row text-cell ${m.cls ?? ""} is-dd glow-surface`}
                  data-control=""
                  onClick={() => setOpen(false)}
                >
                  <span className="press-content press-content-start w-full is-dd" style={{ "--press-lead": "18px" } as CSSProperties}>
                    <span className="press-lead is-dd">
                      <Icon name={m.icon} size={18} className="shrink-0 text-ink-2" />
                    </span>{" "}
                    <span className="font-medium text-[14px] text-ink-2 is-dd">{m.label}</span>
                  </span>
                </Link>
              ))}
              <SeasonPicker className="is-dd" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NoticeMenu() {
  const { notice, unread, markRead } = useAnnouncement();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    markRead();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, markRead]);

  return (
    <div className="notice-slot is-header" ref={root}>
      <button
        type="button"
        className="bar-icon is-header glow-mark"
        data-control=""
        data-glow="mark"
        aria-label="Notifications"
        aria-expanded={open}
        aria-controls="notice-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="press-content">
          <Icon name="bell" />
        </span>
        {unread ? <span className="notice-count is-header">1</span> : null}
      </button>
      {open ? (
        <section id="notice-panel" className="notice-panel is-notices" aria-label="Notifications">
          <header className="is-notices">
            <h2 className="is-notices">Notifications</h2>
          </header>
          <ol className="is-notices">
            <li className="is-notices">
              <span className="dot is-notices" aria-hidden="true" />
              <div className="copy is-notices">
                <p className="title is-notices">
                  <span className="tag update is-notices">What’s new</span>
                  {notice.title}
                </p>
                <p className="body is-notices">{notice.body}</p>
                <div className="meta is-notices">
                  <span>{notice.when}</span>
                  <span className="links is-notices">
                    <Link className="chip is-notices" href={notice.link} onClick={() => setOpen(false)}>
                      Open <Icon name="chevronRight" size={15} />
                    </Link>
                  </span>
                </div>
              </div>
            </li>
          </ol>
        </section>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------- header --- */

export function SiteHeader() {
  const pathname = usePathname();
  const { surprise, open: openTitle } = useTitleSheet();
  const live = useLive();
  const [scrolled, setScrolled] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [narrow, setNarrow] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const mq = window.matchMedia("(width <= 767px)");
    const onMq = () => setNarrow(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  const closeSearch = useCallback(() => {
    setSearching(false);
    setQuery("");
    input.current?.blur();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if (e.key === "/" && !typing) {
        e.preventDefault();
        input.current?.focus();
      } else if (e.key === "Escape" && searching) {
        closeSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    const onOpenSearch = () => input.current?.focus();
    window.addEventListener("icestream:search", onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("icestream:search", onOpenSearch);
    };
  }, [searching, closeSearch]);

  useEffect(() => {
    if (!searching) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [searching]);

  const headerCls = [
    "site-header fixed inset-x-0 top-0 z-(--z-header) pt-[env(safe-area-inset-top)] is-header browse",
    scrolled ? "scrolled" : "",
    searching ? (narrow ? "searching" : "centred") : "",
  ].join(" ");

  return (
    <>
      {searching ? (
        <div className="search-overlay is-header fixed inset-0 z-(--z-search-overlay) overflow-y-auto px-(--gutter) pb-16 pt-[calc(92px+env(safe-area-inset-top))]" onClick={(e) => e.target === e.currentTarget && closeSearch()}>
          <div className="flex justify-center">
            <SearchFilters value={filter} onChange={setFilter} />
          </div>
          {live.tmdb ? (
            <LiveSearchResults
              query={query}
              filter={filter}
              onPick={(t) => {
                closeSearch();
                openTitle(t);
              }}
            />
          ) : (
            <SearchResults
              query={query}
              filter={filter}
              onPick={(t) => {
                closeSearch();
                openTitle(t);
              }}
            />
          )}
        </div>
      ) : null}
      <header className={headerCls}>
        <div className="nav-shade is-header" aria-hidden="true" />
        <nav className="bar is-header" aria-label="Primary">
          <div className="left is-header">
            <span className="glass glass-l themed-static is-header glow-surface" aria-hidden="true" style={{ "--glow-depth": 0.65 } as CSSProperties}>
              <GlowEdge />
            </span>
            <Link href="/" className="brand is-header" aria-label="IceStream home" data-control="" data-glow="none">
              <IceStreamMark size={26} className="brand-mark glow-mark shrink-0 text-ink" />
              <span className="glow-mark wordmark text-ink is-header">{WORDMARK}</span>
            </Link>
            <div className="sections is-header">
              <SectionNav pathname={pathname} />
            </div>
          </div>
          <div className="spacer is-header" />
          <div className="right is-header">
            <form
              role="search"
              className="glass glass-r themed-static is-header glow-surface"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="search-body is-header">
                <label htmlFor="nav-search" className="search-icon is-header">
                  <Icon name="search" />
                </label>
                <div className="search-input-clip relative flex h-full min-w-0 flex-1 items-center is-header">
                  <input
                    ref={input}
                    id="nav-search"
                    type="search"
                    autoComplete="off"
                    placeholder="Search movies, shows, anime or people"
                    aria-label="Search"
                    aria-keyshortcuts="/"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setSearching(true)}
                    className="search-input h-full w-full min-w-0 border-none bg-transparent text-ink placeholder:text-ink-3 is-header"
                  />
                </div>
                {searching ? (
                  <button type="button" className="search-clear is-header" aria-label="Close search" onClick={closeSearch}>
                    <Icon name="close" size={18} />
                  </button>
                ) : null}
              </div>
              <GlowEdge />
            </form>
            <div className={`tail is-header${searching ? " away" : ""}`}>
              <button type="button" className="bar-icon surprise is-header glow-mark" data-control="" data-glow="mark" aria-label="Surprise me" onClick={surprise}>
                <span className="press-content">
                  <Icon name="shuffle" />
                </span>
              </button>
              <NoticeMenu />
              <AccountMenu />
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
