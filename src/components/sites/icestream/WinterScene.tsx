"use client";

import { useEffect, useRef } from "react";
import { fitCanvas, prefersReducedMotion, runWhileVisible, seeded } from "./motion";

/*
 * Page backdrop: a winter night drawn to canvas.
 * Static scenery (sky, hills, trees, cabins) is painted to an offscreen
 * layer on resize; aurora, stars, the train, smoke and lights animate on top.
 */

type Star = { x: number; y: number; r: number; base: number; tw: number; ph: number };
type Cabin = { x: number; y: number; s: number };
type Smoke = { x: number; y: number; s: number; ph: number };
type Light = { x: number; y: number; c: string; ph: number };

const BULB = ["#ff6b6b", "#ffd27a", "#74e6ae", "#7ab8ff", "#f39bff"];

function pine(ctx: CanvasRenderingContext2D, x: number, base: number, h: number, color: string) {
  const w = h * 0.42;
  ctx.fillStyle = color;
  ctx.beginPath();
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const top = base - h + (h * i) / (tiers + 0.6);
    const bottom = base - h * 0.12 - ((tiers - 1 - i) * h) / (tiers * 1.9);
    const half = (w / 2) * (0.45 + (0.55 * (i + 1)) / tiers);
    ctx.moveTo(x, top);
    ctx.lineTo(x + half, bottom);
    ctx.lineTo(x - half, bottom);
    ctx.closePath();
  }
  ctx.fill();
  ctx.fillRect(x - h * 0.03, base - h * 0.14, h * 0.06, h * 0.14);
}

export function WinterScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = document.createElement("canvas");
    let W = 0;
    let H = 0;
    let DPR = 1;
    let stars: Star[] = [];
    let smoke: Smoke[] = [];
    let lights: Light[] = [];
    let treeLights: Light[] = [];
    let horizon = 0;
    let rail = 0;
    let tree = { x: 0, base: 0, h: 0 };

    const paintStill = () => {
      still.width = canvas.width;
      still.height = canvas.height;
      const s = still.getContext("2d");
      if (!s) return;
      s.setTransform(DPR, 0, 0, DPR, 0, 0);
      const rand = seeded(90210);
      horizon = H * 0.67;
      rail = H * 0.78;

      // Sky.
      const sky = s.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, "#0a0d16");
      sky.addColorStop(0.55, "#0b1322");
      sky.addColorStop(1, "#0d1a30");
      s.fillStyle = sky;
      s.fillRect(0, 0, W, H);

      // Distant snowy ridge.
      s.fillStyle = "#283140";
      s.beginPath();
      s.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) {
        const y = horizon + Math.sin(x / 210) * 6 + Math.sin(x / 83 + 1.3) * 3 - 4;
        s.lineTo(x, y);
      }
      s.lineTo(W, H);
      s.fill();
      const ridgeFade = s.createLinearGradient(0, horizon - 10, 0, rail);
      ridgeFade.addColorStop(0, "rgba(160, 180, 210, 0.10)");
      ridgeFade.addColorStop(1, "rgba(20, 24, 32, 0.55)");
      s.fillStyle = ridgeFade;
      s.fillRect(0, horizon - 12, W, rail - horizon + 12);

      // Plain below the railway.
      const field = s.createLinearGradient(0, rail, 0, H);
      field.addColorStop(0, "#1b2029");
      field.addColorStop(1, "#151820");
      s.fillStyle = field;
      s.fillRect(0, rail, W, H - rail);

      // Rail line and telegraph poles.
      s.strokeStyle = "rgba(10, 14, 20, 0.9)";
      s.lineWidth = 1;
      s.beginPath();
      s.moveTo(0, rail - 0.5);
      s.lineTo(W, rail - 0.5);
      s.stroke();
      for (let x = 12; x < W; x += 64) {
        s.fillStyle = "rgba(8, 10, 14, 0.8)";
        s.fillRect(x, rail - 14, 1.2, 14);
        s.fillRect(x - 3, rail - 13, 7, 1);
      }

      // Far town lights along the ridge.
      lights = [];
      for (let i = 0; i < Math.round(W / 22); i++) {
        const x = W * 0.18 + rand() * W * 0.28;
        const y = rail - 4 - rand() * 14;
        lights.push({ x, y, c: rand() < 0.8 ? "#ffd59a" : "#fff2d8", ph: rand() * 6 });
      }

      // Pines: far row then near row.
      for (let x = 10; x < W; x += 26 + rand() * 40) {
        pine(s, x, rail + 10 + rand() * 6, 14 + rand() * 12, "#0e131a");
      }
      for (let x = 40; x < W; x += 90 + rand() * 120) {
        pine(s, x, rail + 52 + rand() * 30, 46 + rand() * 40, "#0a0e13");
      }

      // Cabins: two rows.
      const cabins: Cabin[] = [];
      for (let x = W * 0.12; x < W; x += W * (0.33 + rand() * 0.12)) cabins.push({ x, y: rail + 46 + rand() * 6, s: 0.8 });
      for (let x = W * 0.04; x < W; x += W * (0.17 + rand() * 0.06)) cabins.push({ x, y: H - 22 - rand() * 6, s: 1 });
      smoke = [];
      for (const c of cabins) {
        const w = 30 * c.s;
        const h = 14 * c.s;
        s.fillStyle = "#3a2b25";
        s.fillRect(c.x - w / 2, c.y - h, w, h);
        s.fillStyle = "#d6e1ee";
        s.beginPath();
        s.moveTo(c.x - w / 2 - 4, c.y - h);
        s.lineTo(c.x, c.y - h - 9 * c.s);
        s.lineTo(c.x + w / 2 + 4, c.y - h);
        s.closePath();
        s.fill();
        s.fillStyle = "#ffcf73";
        s.fillRect(c.x - w * 0.3, c.y - h * 0.65, 5 * c.s, 5 * c.s);
        s.fillRect(c.x + w * 0.12, c.y - h * 0.65, 5 * c.s, 5 * c.s);
        // Lamp post.
        s.fillStyle = "#11151b";
        s.fillRect(c.x + w / 2 + 14, c.y - 18 * c.s, 1.4, 18 * c.s);
        for (let k = 0; k < 7; k++) {
          lights.push({ x: c.x - w / 2 - 2 + (k * (w + 4)) / 6, y: c.y - h - 1 - Math.sin((k / 6) * Math.PI) * 6 * c.s, c: BULB[k % BULB.length], ph: rand() * 6 });
        }
        lights.push({ x: c.x + w / 2 + 14.7, y: c.y - 19 * c.s, c: "#ffd59a", ph: 0 });
        smoke.push({ x: c.x + w * 0.28, y: c.y - h - 8 * c.s, s: c.s, ph: rand() * 10 });
      }

      // Snowman.
      const sx = W * 0.33;
      const sy = H - 14;
      s.fillStyle = "#cfd9e6";
      s.beginPath();
      s.arc(sx, sy - 5, 5.5, 0, Math.PI * 2);
      s.arc(sx, sy - 14, 4, 0, Math.PI * 2);
      s.fill();

      // Christmas tree.
      tree = { x: W * 0.79, base: rail + 76, h: Math.min(170, H * 0.19) };
      pine(s, tree.x, tree.base, tree.h, "#13301f");
      treeLights = [];
      for (let row = 1; row <= 6; row++) {
        const y = tree.base - tree.h + (row / 7) * tree.h * 0.9;
        const half = (row / 7) * tree.h * 0.24;
        const count = 2 + row;
        for (let k = 0; k < count; k++) {
          const x = tree.x - half + (k / Math.max(1, count - 1)) * half * 2;
          treeLights.push({ x, y: y + Math.sin((k / count) * Math.PI) * 4, c: BULB[(row + k) % BULB.length], ph: rand() * 6 });
        }
      }

      // Stars.
      stars = [];
      for (let i = 0; i < (W * horizon) / 2600; i++) {
        stars.push({ x: rand() * W, y: rand() * horizon * 0.95, r: rand() < 0.9 ? 0.6 : 1.1, base: 0.25 + rand() * 0.55, tw: 0.4 + rand() * 1.6, ph: rand() * 6 });
      }
    };

    const aurora = (t: number) => {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const bands = [
        { y0: H * 0.13, y1: H * 0.36, x0: 0, x1: W * 0.92, tilt: -0.08, amp: 1 },
        { y0: H * 0.27, y1: H * 0.48, x0: W * 0.48, x1: W, tilt: 0.03, amp: 0.85 },
      ];
      for (const b of bands) {
        const step = 6;
        for (let x = b.x0; x < b.x1; x += step) {
          const u = (x - b.x0) / (b.x1 - b.x0);
          const edge = Math.sin(Math.PI * u) ** 0.6;
          const shimmer = 0.55 + 0.45 * Math.sin(x / 37 + t * 0.6) * Math.sin(x / 91 - t * 0.35);
          const a = 0.11 * edge * shimmer * b.amp;
          if (a <= 0.004) continue;
          const bottom = b.y1 + (x - W / 2) * b.tilt + Math.sin(x / 160 + t * 0.25) * 8;
          const top = b.y0 + (x - W / 2) * b.tilt;
          const g = ctx.createLinearGradient(0, top, 0, bottom + 10);
          g.addColorStop(0, "rgba(30, 160, 140, 0)");
          g.addColorStop(0.55, `rgba(34, 176, 146, ${a * 0.8})`);
          g.addColorStop(0.9, `rgba(46, 200, 160, ${a})`);
          g.addColorStop(1, `rgba(150, 70, 140, ${a * 0.7})`);
          ctx.fillStyle = g;
          ctx.fillRect(x, top, step + 0.5, bottom - top + 10);
        }
      }
      ctx.restore();
    };

    const glowDot = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = (t: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(still, 0, 0);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      for (const s of stars) {
        ctx.globalAlpha = s.base * (0.65 + 0.35 * Math.sin(t * s.tw + s.ph));
        ctx.fillStyle = "#dfe8ff";
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      ctx.globalAlpha = 1;
      aurora(t);

      // Train crossing right → left along the rail.
      const cars = 9;
      const carW = 34;
      const trainW = cars * (carW + 4) + 40;
      const travel = W + trainW + 200;
      const tx = W + 100 - ((t * 22) % travel);
      for (let c = 0; c < cars; c++) {
        const x = tx + 40 + c * (carW + 4);
        ctx.fillStyle = "#14110f";
        ctx.fillRect(x, rail - 9, carW, 8);
        ctx.fillStyle = "#f6b44a";
        ctx.globalAlpha = 0.9;
        ctx.fillRect(x + 3, rail - 7, carW - 6, 2.5);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = "#0e0c0b";
      ctx.fillRect(tx, rail - 12, 36, 11);
      ctx.fillRect(tx + 6, rail - 18, 6, 7);
      for (let k = 0; k < 7; k++) {
        const age = (t * 0.8 + k / 7) % 1;
        ctx.globalAlpha = 0.22 * (1 - age);
        ctx.fillStyle = "#8d96a6";
        ctx.beginPath();
        ctx.arc(tx + 9 + age * 90, rail - 22 - age * 16 - Math.sin(age * 6) * 2, 3 + age * 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Chimney smoke.
      for (const sm of smoke) {
        for (let k = 0; k < 6; k++) {
          const age = (t * 0.12 + sm.ph + k / 6) % 1;
          ctx.globalAlpha = 0.12 * (1 - age);
          ctx.fillStyle = "#aab4c3";
          ctx.beginPath();
          ctx.arc(sm.x + Math.sin(age * 5 + sm.ph) * 4 + age * 10, sm.y - age * 46 * sm.s, (1.5 + age * 5) * sm.s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      for (const l of lights) glowDot(l.x, l.y, 1.1, l.c, 0.65 + 0.35 * Math.sin(t * 1.6 + l.ph));
      for (const l of treeLights) glowDot(l.x, l.y, 1.5, l.c, 0.6 + 0.4 * Math.sin(t * 2.2 + l.ph));

      // Tree star.
      const sx = tree.x;
      const sy = tree.base - tree.h - 6;
      ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 1.4);
      ctx.fillStyle = "#ffe9a8";
      ctx.beginPath();
      ctx.arc(sx, sy, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff3cf";
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 === 0 ? 9 : 3.8;
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    };

    const resize = () => {
      ({ w: W, h: H, dpr: DPR } = fitCanvas(canvas, 1.5));
      paintStill();
      draw(performance.now() / 1000);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    if (prefersReducedMotion()) return () => ro.disconnect();

    let acc = 0;
    const stop = runWhileVisible(canvas, (dt, t) => {
      acc += dt;
      if (acc < 1 / 30) return; // the scene moves slowly; 30fps is plenty
      acc = 0;
      draw(t);
    });
    return () => {
      stop();
      ro.disconnect();
    };
  }, []);

  return (
    <div className="backdrop page-backdrop is-backdrop" aria-hidden="true">
      <canvas ref={ref} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
