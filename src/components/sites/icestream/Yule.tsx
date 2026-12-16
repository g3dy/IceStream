"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { round1, seeded } from "./motion";

/* ---------------------------------------------------------------- frost --- */

/**
 * Frost crystals growing out of the top corner: dendrite branches that thin
 * and fade with distance from the corner. Drawn once per size change.
 */
function drawFrost(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.clientWidth;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  const rand = seeded(1729);
  const reach = size * 1.02;
  ctx.lineCap = "round";

  const branch = (x: number, y: number, angle: number, len: number, width: number, depth: number) => {
    let cx = x;
    let cy = y;
    const steps = Math.max(3, Math.round(len / 7));
    for (let i = 0; i < steps; i++) {
      const seg = len / steps;
      const a = angle + (rand() - 0.5) * 0.22;
      const nx = cx + Math.cos(a) * seg;
      const ny = cy + Math.sin(a) * seg;
      const d = Math.hypot(nx, ny) / reach;
      const alpha = Math.max(0, 0.42 * (1 - d) ** 1.4);
      ctx.strokeStyle = `rgba(226, 238, 255, ${alpha})`;
      ctx.lineWidth = Math.max(0.35, width * (1 - i / steps) * (1 - d * 0.7));
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      if (depth > 0 && i > 0 && rand() < 0.55) {
        const side = rand() < 0.5 ? -1 : 1;
        branch(nx, ny, a + side * (0.6 + rand() * 0.5), len * (0.28 + rand() * 0.22), width * 0.62, depth - 1);
      }
      cx = nx;
      cy = ny;
    }
  };

  const trunks = 9;
  for (let i = 0; i < trunks; i++) {
    const angle = (Math.PI / 2) * ((i + 0.5) / trunks) + (rand() - 0.5) * 0.12;
    branch(0, 0, angle, size * (0.55 + rand() * 0.5), 1.5, 3);
  }

  // Soft rime haze in the very corner.
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.55);
  g.addColorStop(0, "rgba(220, 234, 255, 0.10)");
  g.addColorStop(1, "rgba(220, 234, 255, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
}

function Frost({ flip }: { flip?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    drawFrost(canvas);
    const ro = new ResizeObserver(() => drawFrost(canvas));
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);
  return <canvas ref={ref} aria-hidden="true" className={flip ? "frost is-frost flip" : "frost is-frost"} />;
}

/* ---------------------------------------------------------- drift flakes --- */

type Lane = { left: number; dur: number; delay: number; size: number; alpha: number; sway: number; swing: number; wide: boolean };

const LANES: Lane[] = (() => {
  const rand = seeded(2412);
  return Array.from({ length: 14 }, (_, i) => {
    const size = Math.round(22 + rand() * 42);
    return {
      left: round1(rand() * 98),
      dur: round1(17 + rand() * 13),
      delay: round1(-rand() * 28),
      size,
      alpha: Math.round((0.26 - (size / 64) * 0.15) * 1000) / 1000,
      sway: Math.round(12 + rand() * 30),
      swing: round1(3.6 + rand() * 3.4),
      wide: i >= 6,
    };
  });
})();

/** Fixed seasonal layer: corner frost plus large, soft flakes drifting past. */
export function Yule() {
  return (
    <div aria-hidden="true" className="yule is-yule">
      <Frost />
      <Frost flip />
      <div className="front is-drift" aria-hidden="true">
        {LANES.map((l, i) => (
          <span
            key={i}
            className={`lane is-drift${l.wide ? " wide" : ""}`}
            style={{ left: `${l.left}%`, "--dur": `${l.dur}s`, "--delay": `${l.delay}s` } as CSSProperties}
          >
            <span
              className="flake is-drift"
              style={
                {
                  "--size": `${l.size}px`,
                  "--alpha": l.alpha,
                  "--sway": `${l.sway}px`,
                  "--swing": `${l.swing}s`,
                } as CSSProperties
              }
            />
          </span>
        ))}
      </div>
    </div>
  );
}
