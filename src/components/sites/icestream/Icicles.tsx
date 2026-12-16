"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useViewportWidth } from "./Garland";
import { round1, seeded } from "./motion";

type Icicle = { d: string; shine: string; x: number; len: number; drip: boolean; i: number };
type Fringe = { width: number; height: number; band: string; icicles: Icicle[] };

type FringeOpts = {
  /** Average gap between icicles. */
  spacing: number;
  /** Longest icicle; lengths cluster well below this. */
  maxLen: number;
  /** Depth of the frozen band the icicles hang from. */
  band: number;
  /** One icicle in `dripEvery` carries a falling drop. */
  dripEvery: number;
  seed: number;
};

/** Lays a fringe of tapered icicles under a wavy band of ice across `width`. */
function layoutFringe(width: number, o: FringeOpts): Fringe {
  const rand = seeded(o.seed);
  const bandY = (x: number) => o.band + Math.sin(x / 37) * 1.6 + Math.sin(x / 11 + 2) * 0.9;
  const band: string[] = [`M0 0`];
  for (let x = 0; x <= width + 0.01; x += 6) band.push(`L${round1(x)} ${round1(bandY(x))}`);
  band.push(`L${width} 0Z`);

  const icicles: Icicle[] = [];
  let x = rand() * o.spacing;
  let i = 0;
  while (x < width) {
    // Mostly short, now and then a long spike; pairs of small ones in between.
    const r = rand();
    const len = r > 0.86 ? o.maxLen * (0.7 + rand() * 0.3) : r > 0.45 ? o.maxLen * (0.28 + rand() * 0.3) : o.maxLen * (0.1 + rand() * 0.14);
    const w = Math.max(4, len * (0.16 + rand() * 0.08));
    const top = bandY(x) - 1;
    const bend = (rand() - 0.5) * w * 0.5;
    const tip = top + len;
    const d =
      `M${round1(x - w / 2)} ${round1(top)}` +
      `Q${round1(x - w * 0.36)} ${round1(top + len * 0.55)} ${round1(x + bend)} ${round1(tip)}` +
      `Q${round1(x + w * 0.3)} ${round1(top + len * 0.5)} ${round1(x + w / 2)} ${round1(top)}Z`;
    const shine =
      `M${round1(x - w * 0.18)} ${round1(top + 2)}` +
      `Q${round1(x - w * 0.12)} ${round1(top + len * 0.5)} ${round1(x + bend * 0.7)} ${round1(tip - len * 0.12)}`;
    icicles.push({ d, shine, x: round1(x + bend), len: round1(tip), drip: len > o.maxLen * 0.5 && i % o.dripEvery === 0, i });
    x += o.spacing * (0.45 + rand() * 0.9);
    i++;
  }
  return { width, height: Math.ceil(o.band + o.maxLen + 6), band: band.join(""), icicles };
}

function FringeSvg({ f, scope, gradId }: { f: Fringe; scope: string; gradId: string }) {
  return (
    <>
      <svg className={`ice ${scope}`} focusable="false" width={f.width} height={f.height} viewBox={`0 0 ${f.width} ${f.height}`}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="0.4" stopColor="#c6efff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#7fd4ff" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {f.icicles.map((c) => (
          <g key={c.i} className={`spike ${scope}`} style={{ "--i": c.i } as CSSProperties}>
            <path className={`body ${scope}`} d={c.d} fill={`url(#${gradId})`} />
            <path className={`shine ${scope}`} d={c.shine} />
          </g>
        ))}
        <path className={`band ${scope}`} d={f.band} />
      </svg>
      {f.icicles
        .filter((c) => c.drip)
        .map((c, k) => (
          <span key={c.i} className={`drop ${scope}`} style={{ left: `${c.x}px`, top: `${c.len}px`, "--k": k } as CSSProperties} />
        ))}
    </>
  );
}

/**
 * Glacier header fringe: icicles hanging from the top edge of the page.
 * They grow in after load, glint in a slow wave and drip now and then;
 * the fringe fades out once the page scrolls, like the classic light string.
 */
export function HeaderIcicles() {
  const width = useViewportWidth();
  const [on, setOn] = useState(false);
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setOn(true), 250);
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
  const f = layoutFringe(width, { spacing: narrow ? 22 : 30, maxLen: narrow ? 46 : 68, band: 5, dripEvery: 3, seed: 19 });

  return (
    <div aria-hidden="true" className={`fringe is-icicles${quiet ? " quiet" : ""}${on ? "" : " off"}`} style={{ height: `${f.height}px` }}>
      <FringeSvg f={f} scope="is-icicles" gradId="icicle-fill" />
    </div>
  );
}

/** Glacier footer: an ice shelf along the top border with icicles hanging into the footer. */
export function FooterIce() {
  const width = useViewportWidth();
  if (!width) return <div className="shelf is-shelf" aria-hidden="true" />;
  const f = layoutFringe(width, { spacing: 26, maxLen: 42, band: 7, dripEvery: 4, seed: 23 });
  return (
    <div className="shelf is-shelf" aria-hidden="true" style={{ height: `${f.height}px` }}>
      <FringeSvg f={f} scope="is-shelf" gradId="shelf-fill" />
    </div>
  );
}
