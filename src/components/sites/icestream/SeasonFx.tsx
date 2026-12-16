"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { fitCanvas, prefersReducedMotion } from "./motion";
import { drawOne, PALETTE, type P } from "./Particles";
import { FX_EVENT, fireFx, useSeason, type FxDetail } from "./season-store";
import type { ParticleKind } from "./seasons";

/* --------------------------------------------------------------- bursts --- */

type Burst = P & { life: number; g: number };

/** Burst shape per season particle; bats burst as bats plus embers. */
const BURST_KIND: Record<ParticleKind, ParticleKind> = {
  snow: "snow",
  petals: "petals",
  leaves: "leaves",
  fireflies: "fireflies",
  hearts: "hearts",
  bats: "bats",
  confetti: "confetti",
};

/**
 * Click/tap anywhere and a small burst of the season's particle pops out of
 * the pointer: snowflakes, petals, leaves, hearts, confetti, fireflies or bats.
 */
export function FxLayer() {
  const season = useSeason();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const kind = BURST_KIND[season.particles];
    let W = 0;
    let H = 0;
    let parts: Burst[] = [];
    let raf = 0;
    let last = 0;

    const resize = () => ({ w: W, h: H } = fitCanvas(canvas));
    resize();
    window.addEventListener("resize", resize);

    const tick = (now: number) => {
      const t = now / 1000;
      const dt = last ? Math.min(0.05, t - last) : 0;
      last = t;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.vy += p.g * dt;
        p.vx *= 1 - 1.6 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.life -= dt * 1.1;
        const a = p.a;
        p.a = Math.max(0, Math.min(1, p.life)) * (kind === "snow" ? 0.95 : 1);
        drawOne(ctx, kind, p, t);
        p.a = a;
      }
      ctx.globalAlpha = 1;
      parts = parts.filter((p) => p.life > 0);
      raf = parts.length ? requestAnimationFrame(tick) : 0;
      if (!raf) {
        last = 0;
        ctx.clearRect(0, 0, W, H);
      }
    };

    const burst = (x: number, y: number, count: number) => {
      const colors = PALETTE[kind];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const v = 80 + Math.random() * 180;
        const rising = kind === "hearts" || kind === "fireflies";
        parts.push({
          x,
          y,
          s: kind === "snow" ? 1.4 + Math.random() * 2 : kind === "bats" ? 6 + Math.random() * 5 : kind === "fireflies" ? 1.6 + Math.random() : 3 + Math.random() * 4,
          a: 1,
          vx: Math.cos(ang) * v,
          vy: Math.sin(ang) * v - (rising ? 60 : 90),
          rot: Math.random() * 6.28,
          vr: (Math.random() - 0.5) * 10,
          ph: Math.random() * 6.28,
          c: colors[Math.floor(Math.random() * colors.length)],
          life: 0.9 + Math.random() * 0.5,
          g: rising ? -40 : kind === "bats" ? -120 : 260,
        });
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      burst(e.clientX, e.clientY, kind === "bats" ? 5 : 14);
    };
    const onFx = (e: Event) => {
      const d = (e as CustomEvent<FxDetail>).detail;
      if (d.type === "burst") burst(d.x, d.y, d.count ?? 24);
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener(FX_EVENT, onFx);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener(FX_EVENT, onFx);
    };
  }, [season.particles]);

  return <canvas ref={ref} aria-hidden="true" className="fx-layer" />;
}

/* ----------------------------------------------------------- flashlight --- */

export const FLASHLIGHT_EVENT = "icestream:flashlight";

/** Halloween: "Lights out" dims the whole page except a torch beam that follows the pointer. */
export function Flashlight() {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const toggle = () => setOn((v) => !v);
    window.addEventListener(FLASHLIGHT_EVENT, toggle);
    return () => window.removeEventListener(FLASHLIGHT_EVENT, toggle);
  }, []);

  useEffect(() => {
    if (!on) return;
    const el = ref.current;
    const move = (e: PointerEvent) => {
      el?.style.setProperty("--fx", `${e.clientX}px`);
      el?.style.setProperty("--fy", `${e.clientY}px`);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOn(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("keydown", key);
    };
  }, [on]);

  if (!on) return null;
  return (
    <>
      <div ref={ref} className="flashlight" aria-hidden="true" />
      <button type="button" className="flashlight-off pill pill-active" onClick={() => setOn(false)}>
        Lights on
      </button>
    </>
  );
}

/* ------------------------------------------------------------- egg hunt --- */

const EGGS = 6;
const EGG_COLORS: [string, string][] = [
  ["#ffb3c7", "#ff7aa8"],
  ["#ffe48a", "#ffb84d"],
  ["#9ee6c1", "#4fc48c"],
  ["#a9c8ff", "#6b8cff"],
  ["#d6b6ff", "#9a6bff"],
  ["#ffd1a8", "#ff9a5c"],
];
const eggKey = () => `icestream:eggs:${new Date().getFullYear()}`;
const EGG_EVENT = "icestream:eggs";

function readFound(): string {
  try {
    return localStorage.getItem(eggKey()) ?? "";
  } catch {
    return "";
  }
}
function subscribeFound(cb: () => void) {
  window.addEventListener(EGG_EVENT, cb);
  return () => window.removeEventListener(EGG_EVENT, cb);
}

export const EGGHUNT_EVENT = "icestream:egghunt";

function Egg({ i, x, y, onFind }: { i: number; x: number; y: number; onFind: (i: number, e: React.MouseEvent) => void }) {
  const [a, b] = EGG_COLORS[i % EGG_COLORS.length];
  return (
    <button
      type="button"
      className="egg"
      data-egg={i}
      aria-label={`Hidden egg ${i + 1}`}
      style={{ left: `${x}px`, top: `${y}px`, "--i": i } as CSSProperties}
      onClick={(e) => onFind(i, e)}
    >
      <svg viewBox="0 0 30 38" width="30" height="38" aria-hidden="true">
        <defs>
          <linearGradient id={`egg-${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        </defs>
        <path d="M15 1C7 1 1 14 1 23c0 8 6 14 14 14s14-6 14-14C29 14 23 1 15 1Z" fill={`url(#egg-${i})`} />
        <path d="M2.6 18c4 2.6 8.4-2.6 12.4 0s8.4 2.6 12.4 0" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.2" fill="none" />
        <path d="M2 26c4.4 2.4 8.6-2.4 13 0s8.6 2.4 13 0" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.6" strokeDasharray="1 3.2" strokeLinecap="round" fill="none" />
        <ellipse cx="10" cy="10" rx="2.6" ry="4.4" fill="#fff" opacity="0.45" transform="rotate(20 10 10)" />
      </svg>
    </button>
  );
}

/**
 * Easter: six eggs hidden around the home page, tucked beside the row
 * headings. Found eggs are remembered for the year; a counter shows progress
 * and finding the last one sets off a confetti burst.
 */
export function EggHunt() {
  const found = useSyncExternalStore(subscribeFound, readFound, () => "");
  const [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const count = found ? found.split(",").length : 0;

  useEffect(() => {
    const place = () => {
      const rows = [...document.querySelectorAll<HTMLElement>("main section")];
      if (rows.length < 2) return setSpots([]);
      const pick = Array.from({ length: EGGS }, (_, k) => rows[Math.min(rows.length - 1, Math.round(((k + 0.6) * (rows.length - 1)) / EGGS))]);
      const vw = document.documentElement.clientWidth;
      setSpots(
        pick.map((row, k) => {
          const r = row.getBoundingClientRect();
          const side = [0.36, 0.82, 0.58, 0.24, 0.7, 0.46][k];
          return { x: Math.round(Math.min(vw - 44, Math.max(14, vw * side))), y: Math.round(r.top + window.scrollY + 2) };
        }),
      );
    };
    place();
    const main = document.querySelector("main");
    const ro = new ResizeObserver(place);
    if (main) ro.observe(main);
    return () => ro.disconnect();
  }, []);

  const onFind = useCallback(
    (i: number, e: React.MouseEvent) => {
      const list = new Set(readFound().split(",").filter(Boolean));
      list.add(String(i));
      try {
        localStorage.setItem(eggKey(), [...list].join(","));
      } catch {
        /* still counts for this visit */
      }
      window.dispatchEvent(new Event(EGG_EVENT));
      fireFx({ type: "burst", x: e.clientX, y: e.clientY, count: 26 });
      if (list.size >= EGGS) {
        setToast("You found every egg! Happy Easter.");
        fireFx({ type: "burst", x: window.innerWidth / 2, y: window.innerHeight / 2, count: 80 });
      } else setToast(`Egg found! ${list.size} of ${EGGS}`);
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Banner action: scroll to the next egg still hidden and make it wiggle.
  useEffect(() => {
    const go = () => {
      const left = spots.findIndex((_, i) => !found.split(",").includes(String(i)));
      if (left < 0) return setToast("All six found. See you next Easter!");
      window.scrollTo({ top: spots[left].y - window.innerHeight / 2, behavior: "smooth" });
      const el = document.querySelector<HTMLElement>(`[data-egg="${left}"]`);
      el?.classList.remove("hint");
      void el?.offsetWidth;
      el?.classList.add("hint");
    };
    window.addEventListener(EGGHUNT_EVENT, go);
    return () => window.removeEventListener(EGGHUNT_EVENT, go);
  }, [spots, found]);

  const done = new Set(found.split(",").filter(Boolean));
  return (
    <>
      <div className="egg-layer">
        {spots.map((s, i) => (done.has(String(i)) ? null : <Egg key={i} i={i} x={s.x} y={s.y} onFind={onFind} />))}
      </div>
      <div className="egg-hud pill" role="status">
        <svg viewBox="0 0 30 38" width="12" height="15" aria-hidden="true">
          <path d="M15 1C7 1 1 14 1 23c0 8 6 14 14 14s14-6 14-14C29 14 23 1 15 1Z" fill="currentColor" />
        </svg>
        Egg hunt {count}/{EGGS}
      </div>
      {toast ? (
        <div className="egg-toast" role="status">
          {toast}
        </div>
      ) : null}
    </>
  );
}

/** Mounts the season's extra interactive pieces. */
export function SeasonExtras() {
  const season = useSeason();
  return (
    <>
      <FxLayer />
      {season.id === "halloween" ? <Flashlight /> : null}
      {season.id === "easter" ? <EggHunt /> : null}
    </>
  );
}
