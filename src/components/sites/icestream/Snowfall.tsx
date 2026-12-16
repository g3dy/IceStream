"use client";

import { useEffect, useRef } from "react";
import { fitCanvas, prefersReducedMotion, runWhileVisible } from "./motion";

type Flake = { x: number; y: number; r: number; a: number; vy: number; phase: number; sway: number; freq: number };

type SnowfallProps = {
  /** "page": fixed behind content. "hero": absolute over the hero art. */
  variant?: "page" | "hero";
  density?: number;
};

/** Fine falling snow drawn to canvas; flakes drift on a sine sway. */
export function Snowfall({ variant = "page", density = 1 }: SnowfallProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const flakes: Flake[] = [];
    let W = 0;
    let H = 0;

    const spawn = (y?: number): Flake => {
      const r = 0.5 + Math.pow(Math.random(), 2.2) * 1.9;
      return {
        x: Math.random() * W,
        y: y ?? Math.random() * H,
        r,
        a: 0.3 + Math.random() * 0.55,
        vy: 14 + r * 14 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        sway: 6 + Math.random() * 18,
        freq: 0.3 + Math.random() * 0.5,
      };
    };

    const resize = () => {
      ({ w: W, h: H } = fitCanvas(canvas));
      const target = Math.round(((W * H) / 11000) * density);
      while (flakes.length < target) flakes.push(spawn());
      flakes.length = target;
    };
    resize();

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#f2f6ff";
      for (const f of flakes) {
        const x = f.x + Math.sin(t * f.freq + f.phase) * f.sway;
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    if (prefersReducedMotion()) {
      draw(0);
      return () => ro.disconnect();
    }

    const stop = runWhileVisible(canvas, (dt, t) => {
      for (const f of flakes) {
        f.y += f.vy * dt;
        if (f.y - f.r > H) Object.assign(f, spawn(-4));
      }
      draw(t);
    });
    return () => {
      stop();
      ro.disconnect();
    };
  }, [density]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={variant === "page" ? "snow page-snow is-snow" : "snow is-snow"}
    />
  );
}
