"use client";

import { useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { EGGHUNT_EVENT, FLASHLIGHT_EVENT } from "./SeasonFx";
import { fireFx, setSeasonChoice, useCalendarSeason, useSeason, useSeasonChoice } from "./season-store";
import { easterSunday, SEASON_ORDER, SEASONS, type SeasonId } from "./seasons";
import { useTitleSheet } from "./TitleSheet";

/* ---------------------------------------------------------------- glyphs --- */

const GLYPHS: Record<SeasonId, ReactNode> = {
  winter: (
    <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
      {[0, 60, 120].map((d) => (
        <g key={d} transform={`rotate(${d} 12 12)`}>
          <path d="M12 2v20M12 5l-2.4-2.2M12 5l2.4-2.2M12 19l-2.4 2.2M12 19l2.4 2.2" />
        </g>
      ))}
    </g>
  ),
  christmas: (
    <g>
      <path d="M12 2.5 6 11h2.8L5 16.5h4.2L4 21.5h16l-5.2-5H19L15.2 11H18Z" fill="currentColor" />
      <circle cx="10" cy="12.5" r="1" fill="#ffd27a" />
      <circle cx="14" cy="16.5" r="1" fill="#ff6b6b" />
      <circle cx="9" cy="19" r="1" fill="#8fd3ff" />
      <path d="M12 .8l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2Z" fill="#ffd27a" />
    </g>
  ),
  newyear: (
    <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M12 6.5V3" transform={`rotate(${i * 30} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      <path d="M12 21v-4" />
    </g>
  ),
  valentine: <path d="M12 20.5S3 15 3 8.8C3 6 5.1 4 7.6 4c1.8 0 3.4 1 4.4 2.6C13 5 14.6 4 16.4 4 18.9 4 21 6 21 8.8 21 15 12 20.5 12 20.5Z" fill="currentColor" />,
  spring: (
    <g fill="currentColor">
      {[0, 72, 144, 216, 288].map((d) => (
        <ellipse key={d} cx="12" cy="6.6" rx="3.4" ry="4.6" transform={`rotate(${d} 12 12)`} opacity="0.9" />
      ))}
      <circle cx="12" cy="12" r="2.4" fill="#ffe48a" />
    </g>
  ),
  easter: (
    <g>
      <path d="M12 2C7.6 2 4.5 9 4.5 14c0 4.4 3.4 8 7.5 8s7.5-3.6 7.5-8C19.5 9 16.4 2 12 2Z" fill="currentColor" />
      <path d="M5 12c2.4 1.6 4.6-1.6 7 0s4.6 1.6 7 0" stroke="#fff" strokeOpacity=".8" strokeWidth="1.5" fill="none" />
      <path d="M4.8 16.4c2.4 1.4 4.8-1.4 7.2 0s4.8 1.4 7.2 0" stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" fill="none" />
    </g>
  ),
  summer: (
    <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="4.4" fill="currentColor" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M12 3.2v2" transform={`rotate(${i * 45} 12 12)`} />
      ))}
    </g>
  ),
  autumn: (
    <g>
      <path d="M12 2.5c3 2.8 7 5.4 7 10.2A7 7 0 0 1 12 19.6a7 7 0 0 1-7-6.9C5 8 9 5.3 12 2.5Z" fill="currentColor" />
      <path d="M12 6v15.5M12 11l3-2.4M12 14.5l-3.2-2.6" stroke="rgba(40,16,4,.45)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </g>
  ),
  halloween: (
    <g>
      <path d="M12 6.5c-1.4-.9-3.3-1-4.9-.2C4.5 7.5 3 10.2 3 13.4 3 17.6 6.3 21 10.2 21c.7 0 1.3-.1 1.8-.3.5.2 1.1.3 1.8.3 3.9 0 7.2-3.4 7.2-7.6 0-3.2-1.5-5.9-4.1-7.1-1.6-.8-3.5-.7-4.9.2Z" fill="currentColor" />
      <path d="M12 6.5c0-1.6.6-3 2-4" stroke="#6fbf5a" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M7.6 12.2l1.8-1.6 1.2 1.8ZM16.4 12.2l-1.8-1.6-1.2 1.8ZM8 15.4c1.2 1.4 2.6 2 4 2s2.8-.6 4-2l-1.4.4-1 .9-1.6-.9-1.6.9-1-.9Z" fill="#1a0a00" />
    </g>
  ),
};

export function SeasonGlyph({ id, size = 18, className = "" }: { id: SeasonId; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`season-glyph ${className}`} aria-hidden="true" overflow="visible">
      {GLYPHS[id]}
    </svg>
  );
}

/* ------------------------------------------------------------- calendar --- */

type Upcoming = { label: string; days: number };

/** The next festival day on the calendar (or today's), for the countdown chip. */
function nextFestival(now: Date): Upcoming {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const DAY = 86400000;
  const days = (d: Date) => Math.round((d.getTime() - today) / DAY);
  const list: Upcoming[] = [];
  for (const y of [now.getFullYear(), now.getFullYear() + 1]) {
    list.push(
      { label: "Valentine's Day", days: days(new Date(y, 1, 14)) },
      { label: "Easter Sunday", days: days(easterSunday(y)) },
      { label: "Halloween", days: days(new Date(y, 9, 31)) },
      { label: "Christmas Day", days: days(new Date(y, 11, 25)) },
      { label: "New Year's Eve", days: days(new Date(y, 11, 31)) },
    );
  }
  return list.filter((u) => u.days >= 0).sort((a, b) => a.days - b.days)[0];
}

const subscribeNothing = () => () => {};
function useUpcoming(): Upcoming | null {
  const key = useSyncExternalStore(
    subscribeNothing,
    () => {
      const u = nextFestival(new Date());
      return `${u.label}|${u.days}`;
    },
    () => "",
  );
  if (!key) return null;
  const [label, days] = key.split("|");
  return { label, days: Number(days) };
}

/* ------------------------------------------------------ hero greeting --- */

export function SeasonGreeting() {
  const season = useSeason();
  return (
    <div className="season-greeting pill" key={season.id}>
      <SeasonGlyph id={season.id} size={15} />
      <span>{season.greeting}</span>
    </div>
  );
}

/* -------------------------------------------------------------- banner --- */

/**
 * Seasonal banner between the rows: greeting, a line about the season, the
 * season's interactive action and a countdown to the next festival.
 */
export function SeasonBanner() {
  const season = useSeason();
  const upcoming = useUpcoming();
  const { surprise } = useTitleSheet();
  const btn = useRef<HTMLButtonElement>(null);

  const act = () => {
    const r = btn.current?.getBoundingClientRect();
    const fx = season.action.fx;
    if (fx === "flashlight") window.dispatchEvent(new Event(FLASHLIGHT_EVENT));
    else if (fx === "egghunt") window.dispatchEvent(new Event(EGGHUNT_EVENT));
    else if (fx === "shuffle") surprise();
    else {
      fireFx({ type: "action" });
      if (r) fireFx({ type: "burst", x: r.left + r.width / 2, y: r.top + r.height / 2, count: 40 });
    }
  };

  return (
    <section className="season-banner-wrap px-(--gutter)" aria-labelledby="season-banner-title">
      <div className="season-banner" key={season.id}>
        <div className="season-banner-art" aria-hidden="true">
          <SeasonGlyph id={season.id} size={168} className="season-banner-glyph" />
        </div>
        <div className="season-banner-copy">
          <p className="season-kicker">
            <SeasonGlyph id={season.id} size={14} />
            {season.festival ? "Festival mode" : "Season"} · {season.label}
          </p>
          <h2 id="season-banner-title" className="season-title">
            {season.greeting}
          </h2>
          <p className="season-blurb">{season.blurb}</p>
          <div className="season-actions">
            <button ref={btn} type="button" className="btn btn-primary glow-surface" onClick={act}>
              <span className="press-content">{season.action.label}</span>
            </button>
            {upcoming ? (
              <span className="season-countdown pill">
                {upcoming.days === 0 ? `${upcoming.label} is today` : `${upcoming.label} in ${upcoming.days} day${upcoming.days === 1 ? "" : "s"}`}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- picker --- */

/** Season picker for the account menu and the mobile account sheet. */
export function SeasonPicker({ className = "" }: { className?: string }) {
  const choice = useSeasonChoice();
  const today = useCalendarSeason();
  return (
    <label className={`season-picker ${className}`}>
      <span className="look-label">Season</span>
      <span className="season-select-wrap">
        <select className="season-select" value={choice} onChange={(e) => setSeasonChoice(e.target.value as SeasonId | "auto")}>
          <option value="auto">Auto · {SEASONS[today].label}</option>
          {SEASON_ORDER.map((id) => (
            <option key={id} value={id}>
              {SEASONS[id].label}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}

/* ------------------------------------------------------- tab bar frost --- */

const TAB_ICICLES = [
  [0.14, 7], [0.2, 11], [0.27, 6], [0.35, 14], [0.42, 8], [0.5, 12], [0.57, 7], [0.64, 15], [0.71, 9], [0.79, 12], [0.86, 6],
] as const;

/**
 * Mobile tab bar dressing for cold seasons: a snow drift settled on top,
 * icicles under the bar, and a few glints running along the frost.
 */
export function TabFrost() {
  const season = useSeason();
  if (!season.frost) return <span className="tab-edge" aria-hidden="true" />;
  return (
    <span className="tab-frost" aria-hidden="true">
      <svg className="tab-snow" viewBox="0 0 400 22" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tab-snow-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#e3f3ff" />
            <stop offset="1" stopColor="#b9dcf5" />
          </linearGradient>
        </defs>
        <path
          d="M26 22C30 13 40 10 52 11c10-6 22-6 30 1 9-5 22-5 30 2 12-6 26-4 34 2 10-6 24-6 32 0 11-5 26-4 34 2 9-5 22-6 31 0 11-5 25-4 33 2 10-6 23-5 31 1 9-4 20-3 26 3 8-2 15 1 18 9Z"
          fill="url(#tab-snow-fill)"
        />
        <path d="M60 13c10-4 20-4 28 0M150 12c9-3 18-3 26 0M246 13c10-4 20-4 28 0" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" fill="none" />
      </svg>
      <svg className="tab-icicles" viewBox="0 0 400 18" preserveAspectRatio="none">
        {TAB_ICICLES.map(([x, len], i) => (
          <path key={i} d={`M${x * 400 - 3} 0Q${x * 400 - 1.5} ${len * 0.6} ${x * 400} ${len}Q${x * 400 + 1.5} ${len * 0.6} ${x * 400 + 3} 0Z`} fill="#dff3ff" opacity="0.85" />
        ))}
      </svg>
      {[0.18, 0.47, 0.76].map((x, i) => (
        <span key={i} className="tab-glint" style={{ left: `${x * 100}%`, "--i": i } as CSSProperties} />
      ))}
    </span>
  );
}
