"use client";

import { useEffect, useRef } from "react";
import { fitCanvas, prefersReducedMotion, runWhileVisible } from "./motion";
import { FX_EVENT, type FxDetail } from "./season-store";
import type { ParticleKind } from "./seasons";

/*
 * Seasonal particles on one canvas. Snow, blossom petals, leaves and confetti
 * fall; hearts float upward; fireflies wander and blink; bats flap across.
 * The seasonal banner's action ("Let it snow", "Rake the leaves"…) triples the
 * page layer's density for a few seconds.
 */

export type P = { x: number; y: number; s: number; a: number; vx: number; vy: number; rot: number; vr: number; ph: number; c: string };

export const PALETTE: Record<ParticleKind, string[]> = {
  snow: ["#f2f6ff"],
  petals: ["#ffc4dc", "#ffd9e8", "#fff0f5", "#f7b2cf"],
  leaves: ["#ff9f4a", "#e8623a", "#f2c14e", "#c2552f", "#ffb35c"],
  fireflies: ["#f7ff9e", "#d6ff8a", "#fff3a3"],
  hearts: ["#ff7aa8", "#ff4d79", "#ffb3cb"],
  bats: ["#07040c"],
  confetti: ["#ffd27a", "#ff8fb1", "#8fd3ff", "#b6a2ff", "#9ef0c4", "#ffffff"],
};

/** Particles per 10 000 px² at density 1. */
const BASE: Record<ParticleKind, number> = { snow: 0.9, petals: 0.22, leaves: 0.16, fireflies: 0.12, hearts: 0.1, bats: 0.012, confetti: 0.3 };

function spawn(kind: ParticleKind, W: number, H: number, fresh: boolean): P {
  const r = Math.random;
  const c = PALETTE[kind][Math.floor(r() * PALETTE[kind].length)];
  const p: P = { x: r() * W, y: fresh ? r() * H : -12, s: 1, a: 1, vx: 0, vy: 0, rot: r() * 6.28, vr: 0, ph: r() * 6.28, c };
  switch (kind) {
    case "snow":
      p.s = 0.5 + Math.pow(r(), 2.2) * 1.9;
      p.a = 0.3 + r() * 0.55;
      p.vy = 14 + p.s * 14 + r() * 10;
      break;
    case "petals":
      p.s = 3 + r() * 3.5;
      p.a = 0.55 + r() * 0.4;
      p.vy = 16 + r() * 18;
      p.vx = 8 + r() * 14;
      p.vr = (r() - 0.5) * 2.4;
      break;
    case "leaves":
      p.s = 5 + r() * 5;
      p.a = 0.7 + r() * 0.3;
      p.vy = 22 + r() * 22;
      p.vx = -6 + r() * 16;
      p.vr = (r() - 0.5) * 3;
      break;
    case "confetti":
      p.s = 2.5 + r() * 3;
      p.a = 0.75 + r() * 0.25;
      p.vy = 26 + r() * 30;
      p.vr = (r() - 0.5) * 8;
      break;
    case "hearts":
      p.s = 4 + r() * 6;
      p.a = 0.35 + r() * 0.45;
      p.vy = -(10 + r() * 16);
      if (!fresh) p.y = H + 12;
      break;
    case "fireflies":
      p.s = 1.2 + r() * 1.6;
      p.vx = (r() - 0.5) * 16;
      p.vy = (r() - 0.5) * 12;
      if (!fresh) p.y = r() * H;
      break;
    case "bats":
      p.s = 7 + r() * 9;
      p.vx = (r() < 0.5 ? -1 : 1) * (50 + r() * 60);
      p.vy = (r() - 0.5) * 10;
      p.x = fresh ? r() * W : p.vx > 0 ? -30 : W + 30;
      p.y = r() * H * 0.7;
      break;
  }
  return p;
}

function heart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.45);
  ctx.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
  ctx.fill();
}

function bat(ctx: CanvasRenderingContext2D, s: number, flap: number) {
  const w = s * (0.55 + 0.45 * Math.abs(flap));
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-w * 0.5, -s * 0.5 * flap, -w * 1.3, -s * 0.25 * flap);
  ctx.quadraticCurveTo(-w * 0.9, s * 0.05, -w * 0.75, s * 0.25);
  ctx.quadraticCurveTo(-w * 0.45, s * 0.05, -s * 0.12, s * 0.28);
  ctx.lineTo(0, s * 0.12);
  ctx.lineTo(s * 0.12, s * 0.28);
  ctx.quadraticCurveTo(w * 0.45, s * 0.05, w * 0.75, s * 0.25);
  ctx.quadraticCurveTo(w * 0.9, s * 0.05, w * 1.3, -s * 0.25 * flap);
  ctx.quadraticCurveTo(w * 0.5, -s * 0.5 * flap, 0, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -s * 0.05, s * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

export function drawOne(ctx: CanvasRenderingContext2D, kind: ParticleKind, p: P, t: number) {
  ctx.fillStyle = p.c;
  switch (kind) {
    case "snow": {
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(t * 0.5 + p.ph) * 12, p.y, p.s, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    case "fireflies": {
      const blink = Math.max(0, Math.sin(t * 1.3 + p.ph));
      ctx.globalAlpha = 0.15 + 0.85 * blink;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 6);
      g.addColorStop(0, p.c);
      g.addColorStop(1, "rgba(247, 255, 158, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(p.x - p.s * 6, p.y - p.s * 6, p.s * 12, p.s * 12);
      return;
    }
  }
  ctx.save();
  ctx.globalAlpha = p.a;
  ctx.translate(p.x + (kind === "bats" ? 0 : Math.sin(t * 0.8 + p.ph) * 10), p.y);
  ctx.rotate(kind === "bats" ? 0 : p.rot);
  if (kind === "petals") {
    ctx.beginPath();
    ctx.ellipse(0, 0, p.s, p.s * 0.55 * Math.abs(Math.cos(p.rot * 1.3)) + 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "leaves") {
    const s = p.s;
    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.rot)));
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, -s * 0.75, s, 0);
    ctx.quadraticCurveTo(0, s * 0.75, -s, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(60, 20, 10, 0.35)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.lineTo(s * 1.15, 0);
    ctx.stroke();
  } else if (kind === "confetti") {
    ctx.scale(1, Math.cos(t * 4 + p.ph));
    ctx.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9);
  } else if (kind === "hearts") {
    heart(ctx, p.s);
  } else if (kind === "bats") {
    ctx.globalAlpha = 0.85;
    if (p.vx < 0) ctx.scale(-1, 1);
    bat(ctx, p.s, Math.sin(t * 14 + p.ph));
  }
  ctx.restore();
}

type ParticlesProps = {
  kind: ParticleKind;
  /** "page": fixed behind content. "hero": absolute over the hero art. */
  variant?: "page" | "hero";
  density?: number;
};

export function Particles({ kind, variant = "page", density = 1 }: ParticlesProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parts: P[] = [];
    let W = 0;
    let H = 0;
    let boostUntil = 0;
    const target = (now: number) => Math.round(((W * H) / 10000) * BASE[kind] * density * (now < boostUntil ? 3.2 : 1));

    const resize = () => {
      ({ w: W, h: H } = fitCanvas(canvas));
      const n = target(0);
      while (parts.length < n) parts.push(spawn(kind, W, H, true));
      parts.length = n;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onFx = (e: Event) => {
      const d = (e as CustomEvent<FxDetail>).detail;
      if (d.type === "action" && variant === "page") boostUntil = performance.now() / 1000 + 9;
    };
    window.addEventListener(FX_EVENT, onFx);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) drawOne(ctx, kind, p, t);
      ctx.globalAlpha = 1;
    };

    if (prefersReducedMotion()) {
      draw(0);
      return () => {
        ro.disconnect();
        window.removeEventListener(FX_EVENT, onFx);
      };
    }

    const stop = runWhileVisible(canvas, (dt, t) => {
      const want = target(t);
      if (parts.length < want) for (let i = 0; i < 4 && parts.length < want; i++) parts.push(spawn(kind, W, H, false));
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (kind === "fireflies") {
          p.vx += (Math.random() - 0.5) * 30 * dt;
          p.vy += (Math.random() - 0.5) * 30 * dt;
          p.vx = Math.max(-18, Math.min(18, p.vx));
          p.vy = Math.max(-14, Math.min(14, p.vy));
          if (p.x < -20) p.x = W + 20;
          if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20;
          if (p.y > H + 20) p.y = -20;
          continue;
        }
        const gone = p.y > H + 20 || p.y < -30 || p.x < -60 || p.x > W + 60;
        if (gone) {
          // Thin out after a boost by not replacing extras.
          if (parts.length > want) parts.splice(i, 1);
          else parts[i] = spawn(kind, W, H, false);
        }
      }
      draw(t);
    });
    return () => {
      stop();
      ro.disconnect();
      window.removeEventListener(FX_EVENT, onFx);
    };
  }, [kind, variant, density]);

  return <canvas ref={ref} aria-hidden="true" className={variant === "page" ? "snow page-snow is-snow" : "snow is-snow"} />;
}
