"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { round1, seeded } from "./motion";

type Bulb = { x: number; y: number; tilt: number; color: string; breathes: boolean };
type Layout = { width: number; height: number; d: string; bulbs: Bulb[] };

type SwagOpts = {
  /** Approximate horizontal span of each swag. */
  span: number;
  /** Hook height (can be above 0 so the hooks sit off-screen). */
  hookY: number;
  /** Sag depth for each swag; cycled. */
  depths: number[];
  /** Approximate horizontal spacing between bulbs. */
  spacing: number;
  colors: string[];
  breatheEvery?: number;
  seed: number;
};

/** Lays a light cord across `width` as a run of hanging swags. */
function layoutGarland(width: number, o: SwagOpts): Layout {
  const rand = seeded(o.seed);
  const n = Math.max(1, Math.round(width / o.span));
  const span = width / n;
  const ys: number[] = [];
  const yAt = (x: number) => {
    const k = Math.min(n - 1, Math.floor(x / span));
    const t = (x - k * span) / span; // 0..1 inside swag k
    const depth = o.depths[k % o.depths.length];
    // Catenary-like profile: steep near hooks, flat at the bottom.
    const s = 1 - Math.pow(Math.abs(2 * t - 1), 1.7);
    return o.hookY + depth * s;
  };
  const pts: string[] = [];
  for (let x = 0; x <= width + 0.01; x += 4) {
    const y = yAt(x);
    ys.push(y);
    pts.push(`${pts.length ? "L" : "M"}${round1(x)} ${round1(y)}`);
  }
  const bulbs: Bulb[] = [];
  let i = 0;
  for (let k = 0; k < n; k++) {
    const count = Math.max(3, Math.round(span / o.spacing));
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count;
      const x = k * span + t * span;
      const y = yAt(x);
      const slope = (yAt(Math.min(width, x + 2)) - yAt(Math.max(0, x - 2))) / 4;
      const jitter = (rand() - 0.5) * 3;
      bulbs.push({
        x: round1(x),
        y: round1(y),
        tilt: round1((Math.atan(slope) * 180) / Math.PI * 0.85 + jitter),
        color: o.colors[i % o.colors.length],
        breathes: o.breatheEvery ? i % o.breatheEvery === 1 : false,
      });
      i++;
    }
  }
  const height = Math.ceil(Math.max(...ys) + 50);
  return { width, height, d: pts.join(" "), bulbs };
}

export function useViewportWidth() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const read = () => setW(document.documentElement.clientWidth);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return w;
}

function Bulbs({ bulbs, scope, tw }: { bulbs: Bulb[]; scope: string; tw?: string }) {
  return (
    <>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className={`bulb ${b.color} ${scope}${b.breathes ? " breathes" : ""}`}
          style={{ left: `${b.x}px`, top: `${b.y}px`, "--tilt": `${b.tilt}deg`, "--i": i, ...(tw ? { "--tw": tw } : {}) } as CSSProperties}
        >
          <span className={`glow ${scope}`} /> <span className={`cap ${scope}`} />{" "}
          <span className={`glass ${scope}`}>
            <span className={`lit ${scope}`} />
          </span>
        </span>
      ))}
    </>
  );
}

/**
 * Header garland: swags of red/green bulbs hung across the top of the page.
 * Lights switch on in sequence after load and the string fades out once the
 * page scrolls (the header then condenses into one glass bar).
 */
export function HeaderGarland({ colors = ["red", "green"] }: { colors?: string[] }) {
  const width = useViewportWidth();
  const [on, setOn] = useState(false);
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setOn(true), 350);
    const onScroll = () => setQuiet(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!width) return null;
  const narrow = width < 768;
  const g = layoutGarland(width, {
    span: narrow ? 200 : 286,
    hookY: -10,
    depths: narrow ? [62, 56] : [96, 90],
    spacing: narrow ? 34 : 44,
    colors,
    breatheEvery: 4,
    seed: 7,
  });

  return (
    <div
      aria-hidden="true"
      className={`string is-lights${quiet ? " quiet" : ""}${on ? "" : " off"}`}
      style={{ height: `${g.height}px` }}
    >
      <svg className="wire is-lights" focusable="false" width={g.width} height={g.height} viewBox={`0 0 ${g.width} ${g.height}`}>
        <path className="cord is-lights" d={g.d} />
        <path className="sheen is-lights" d={g.d} />
      </svg>
      <Bulbs bulbs={g.bulbs} scope="is-lights" tw="5s" />
    </div>
  );
}

/** Footer eaves: a snow drift along the top border with a slack light cord. */
export function FooterEaves() {
  const width = useViewportWidth();
  const g = width
    ? layoutGarland(width, {
        span: 222,
        hookY: 0,
        depths: [20, 14, 24, 18],
        spacing: 34,
        colors: ["red", "green", "amber"],
        seed: 11,
      })
    : null;

  return (
    <div className="eaves is-eaves" aria-hidden="true">
      <svg className="drift back is-eaves" viewBox="0 0 1000 40" preserveAspectRatio="none" focusable="false">
        <path className="is-eaves" d="M0 40V20Q90 6 210 14T470 10T720 16T1000 8V40Z" />
      </svg>{" "}
      <svg className="drift front is-eaves" viewBox="0 0 1000 40" preserveAspectRatio="none" focusable="false">
        <defs className="is-eaves">
          <linearGradient id="eaves-snow" x1="0" y1="0" x2="0" y2="1" className="is-eaves">
            <stop offset="0" stopColor="#dbe6f4" className="is-eaves" />
            <stop offset="0.5" stopColor="#93a6c2" className="is-eaves" />
            <stop offset="1" stopColor="#3b4a62" className="is-eaves" />
          </linearGradient>
        </defs>
        <path fill="url(#eaves-snow)" d="M0 40V24Q70 14 170 20T400 16T610 24T830 14T1000 20V40Z" className="is-eaves" />
      </svg>{" "}
      {g ? (
        <div className="lights is-eaves" style={{ height: "70px" }}>
          <svg className="wire is-eaves" focusable="false" width={g.width} height={70} viewBox={`0 0 ${g.width} 70`}>
            <path className="cord is-eaves" d={g.d} />
            <path className="sheen is-eaves" d={g.d} />
          </svg>
          <Bulbs bulbs={g.bulbs} scope="is-eaves" />
        </div>
      ) : null}
    </div>
  );
}

/**
 * Easter bunting: pastel pennants hung along the same swags as the light
 * string. Pennants sway gently and the string fades out on scroll.
 */
export function HeaderBunting({ colors }: { colors: string[] }) {
  const width = useViewportWidth();
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    const onScroll = () => setQuiet(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!width) return null;
  const narrow = width < 768;
  const g = layoutGarland(width, {
    span: narrow ? 200 : 286,
    hookY: -6,
    depths: narrow ? [44, 40] : [70, 64],
    spacing: narrow ? 26 : 32,
    colors,
    seed: 5,
  });
  return (
    <div aria-hidden="true" className={`string bunting is-lights${quiet ? " quiet" : ""}`} style={{ height: `${g.height}px` }}>
      <svg className="wire is-lights" focusable="false" width={g.width} height={g.height} viewBox={`0 0 ${g.width} ${g.height}`}>
        <path className="twine" d={g.d} />
        {g.bulbs.map((b, i) => (
          <g key={i} className="pennant" transform={`translate(${b.x} ${b.y}) rotate(${b.tilt})`} style={{ "--i": i } as CSSProperties}>
            <path d="M-9 0H9L0 20Z" fill={b.color} />
            <path d="M-9 0H9L7 3H-7Z" fill="rgba(255,255,255,0.35)" />
          </g>
        ))}
      </svg>
    </div>
  );
}
