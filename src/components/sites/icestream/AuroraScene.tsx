"use client";

import { useEffect, useRef } from "react";
import { fitCanvas, prefersReducedMotion, runWhileVisible, seeded } from "./motion";
import { FX_EVENT, type FxDetail } from "./season-store";
import type { SkyConfig } from "./seasons";

/*
 * Glacier backdrop: a polar night over a glacier range.
 * The sky and the mountains are painted once per resize. Stars, three aurora
 * curtains (drawn small and scaled up for softness), the aurora's reflection
 * on a frozen lake and the odd shooting star animate on top.
 */

type Star = { x: number; y: number; r: number; base: number; tw: number; ph: number };
type Curtain = { y: number; amp: number; len: number; speed: number; height: number; seed: number };
type Peak = { x: number; y: number };

const CURTAINS: Curtain[] = [
  { y: 0.2, amp: 0.05, len: 0.42, speed: 0.07, height: 0.26, seed: 3 },
  { y: 0.13, amp: 0.04, len: 0.31, speed: -0.05, height: 0.22, seed: 11 },
  { y: 0.27, amp: 0.035, len: 0.55, speed: 0.04, height: 0.18, seed: 29 },
];

/** rgba(...) with its alpha replaced. */
const fade = (rgba: string, a: number) => rgba.replace(/[\d.]+\)$/, `${a})`);

type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };
const FIREWORK = ["#ffd27a", "#ff8fb1", "#8fd3ff", "#b6a2ff", "#9ef0c4", "#ffffff"];

/** Jagged ridge line from left to right. */
function ridge(rand: () => number, W: number, base: number, rise: number, step: [number, number]): Peak[] {
  const pts: Peak[] = [{ x: -20, y: base - rise * 0.3 }];
  let x = -20;
  let up = true;
  while (x < W + 40) {
    x += step[0] + rand() * step[1];
    const h = up ? rise * (0.55 + rand() * 0.45) : rise * (0.12 + rand() * 0.3);
    pts.push({ x, y: base - h });
    up = !up;
  }
  return pts;
}

/** Fills a range and shades every sunward (rising) face so the peaks read as ice facets. */
function paintRange(s: CanvasRenderingContext2D, pts: Peak[], floor: number, body: string, face: string, snow: string) {
  s.fillStyle = body;
  s.beginPath();
  s.moveTo(pts[0].x, floor);
  for (const p of pts) s.lineTo(p.x, p.y);
  s.lineTo(pts[pts.length - 1].x, floor);
  s.closePath();
  s.fill();
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (b.y >= a.y) continue; // only faces that climb toward a peak
    const foot = { x: b.x + (b.x - a.x) * 0.18, y: floor };
    s.fillStyle = face;
    s.beginPath();
    s.moveTo(a.x, a.y);
    s.lineTo(b.x, b.y);
    s.lineTo(foot.x, foot.y);
    s.lineTo(a.x + (b.x - a.x) * 0.35, floor);
    s.closePath();
    s.fill();
    // Snow cap on the top third of the face.
    const t = 0.36;
    s.fillStyle = snow;
    s.beginPath();
    s.moveTo(b.x, b.y);
    s.lineTo(b.x + (a.x - b.x) * t, b.y + (a.y - b.y) * t);
    s.lineTo(b.x + (a.x - b.x) * t * 0.55 + (b.x - a.x) * 0.06, b.y + (a.y - b.y) * t * 0.82);
    s.lineTo(b.x + (foot.x - b.x) * t * 0.5, b.y + (foot.y - b.y) * t * 0.3);
    s.closePath();
    s.fill();
  }
}

export function AuroraScene({ sky: cfg }: { sky: SkyConfig }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sky = document.createElement("canvas");
    const front = document.createElement("canvas");
    const glow = document.createElement("canvas");
    const SCALE = 0.25; // aurora is drawn at quarter size and scaled up: free blur
    let W = 0;
    let H = 0;
    let DPR = 1;
    let lake = 0;
    let stars: Star[] = [];
    let shoot = { at: 4, x: 0, y: 0, dx: 0, dy: 0 };
    let sparks: Spark[] = [];
    let lastT = 0;
    let nextShell = 2;

    const launch = (x: number, y: number) => {
      const color = FIREWORK[Math.floor(Math.random() * FIREWORK.length)];
      const n = 46;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.1;
        const v = 70 + Math.random() * 70;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
      }
    };

    const paintStill = () => {
      for (const c of [sky, front]) {
        c.width = canvas.width;
        c.height = canvas.height;
      }
      glow.width = Math.max(1, Math.round(W * SCALE));
      glow.height = Math.max(1, Math.round(H * SCALE));
      const rand = seeded(4242);
      lake = H * 0.8;

      const s = sky.getContext("2d");
      const f = front.getContext("2d");
      if (!s || !f) return;
      s.setTransform(DPR, 0, 0, DPR, 0, 0);
      f.setTransform(DPR, 0, 0, DPR, 0, 0);

      const g = s.createLinearGradient(0, 0, 0, lake);
      g.addColorStop(0, cfg.sky[0]);
      g.addColorStop(0.5, cfg.sky[1]);
      g.addColorStop(1, cfg.sky[2]);
      s.fillStyle = g;
      s.fillRect(0, 0, W, H);

      // Moon or sun with a soft halo.
      if (cfg.body) {
        const b = cfg.body;
        const bx = W * b.x;
        const by = lake * b.y;
        const halo = s.createRadialGradient(bx, by, b.r * 0.6, bx, by, b.r * 5);
        halo.addColorStop(0, b.glow);
        halo.addColorStop(1, fade(b.glow, 0));
        s.fillStyle = halo;
        s.fillRect(bx - b.r * 5, by - b.r * 5, b.r * 10, b.r * 10);
        s.fillStyle = b.color;
        s.beginPath();
        s.arc(bx, by, b.r, 0, Math.PI * 2);
        s.fill();
        if (b.kind === "moon") {
          s.fillStyle = "rgba(0, 0, 0, 0.07)";
          for (const [cx, cy, cr] of [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.38, 0.12], [0.35, -0.35, 0.1]]) {
            s.beginPath();
            s.arc(bx + cx * b.r, by + cy * b.r, cr * b.r, 0, Math.PI * 2);
            s.fill();
          }
        }
      }

      stars = [];
      const count = Math.round(((W * lake) / 4200) * cfg.stars);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: rand() * W,
          y: rand() * lake * 0.8,
          r: rand() < 0.08 ? 1.3 : 0.4 + rand() * 0.6,
          base: 0.25 + rand() * 0.6,
          tw: 0.6 + rand() * 1.8,
          ph: rand() * 6.28,
        });
      }

      // Far range: pale, hazy. Near range: deep ice with bright facets.
      const far = ridge(rand, W, lake - H * 0.02, H * 0.24, [70, 90]);
      paintRange(f, far, lake, cfg.far[0], cfg.far[1], cfg.far[2]);
      const haze = f.createLinearGradient(0, lake - H * 0.26, 0, lake);
      haze.addColorStop(0, fade(cfg.lake[0], 0));
      haze.addColorStop(1, fade(cfg.lake[0], 0.7));
      f.fillStyle = haze;
      f.fillRect(0, lake - H * 0.26, W, H * 0.26);
      const near = ridge(rand, W, lake + 2, H * 0.16, [90, 140]);
      paintRange(f, near, lake + 2, cfg.near[0], cfg.near[1], cfg.near[2]);

      // Frozen lake.
      const ice = f.createLinearGradient(0, lake, 0, H);
      ice.addColorStop(0, cfg.lake[0]);
      ice.addColorStop(1, cfg.lake[1]);
      f.fillStyle = ice;
      f.fillRect(0, lake, W, H - lake);
      // Pressure cracks across the ice.
      f.strokeStyle = "rgba(150, 210, 255, 0.10)";
      f.lineWidth = 1;
      for (let i = 0; i < 14; i++) {
        let x = rand() * W;
        let y = lake + 6 + rand() * (H - lake - 10);
        f.beginPath();
        f.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          x += 20 + rand() * 60;
          y += (rand() - 0.5) * 8;
          f.lineTo(x, y);
        }
        f.stroke();
      }
      f.fillStyle = "rgba(190, 230, 255, 0.35)";
      f.fillRect(0, lake + 1, W, 1);
    };

    const drawAurora = (t: number) => {
      const a = glow.getContext("2d");
      if (!a) return;
      const gw = glow.width;
      const gh = glow.height;
      a.clearRect(0, 0, gw, gh);
      a.globalCompositeOperation = "lighter";
      if (!cfg.aurora) return;
      for (let ci = 0; ci < CURTAINS.length; ci++) {
        const c = CURTAINS[ci];
        const hue = cfg.aurora[ci];
        const grad = a.createLinearGradient(0, 0, 0, 1);
        grad.addColorStop(0, fade(hue, 0));
        grad.addColorStop(0.18, hue);
        grad.addColorStop(1, fade(hue, 0));
        a.fillStyle = grad;
        for (let x = 0; x < gw; x += 1) {
          const u = x / gw;
          const wave =
            Math.sin(u / c.len * 6.28 + t * c.speed * 6.28 + c.seed) * c.amp +
            Math.sin(u * 17 + t * 0.6 + c.seed) * c.amp * 0.25;
          const top = (c.y + wave) * gh;
          const ht = c.height * gh * (0.75 + 0.25 * Math.sin(u * 9 + t * 0.4 + c.seed));
          const fold = 0.5 + 0.5 * Math.sin(u * 23 + t * 0.9 + c.seed * 2);
          a.globalAlpha = 0.18 + 0.32 * fold * (0.6 + 0.4 * Math.sin(u * 3.1 + t * 0.2 + c.seed));
          a.setTransform(1, 0, 0, ht, x, top);
          a.fillRect(0, 0, 1, 1);
        }
        a.setTransform(1, 0, 0, 1, 0, 0);
      }
      a.globalAlpha = 1;
      a.globalCompositeOperation = "source-over";
    };

    const draw = (t: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(sky, 0, 0);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      for (const st of stars) {
        ctx.globalAlpha = st.base * (0.55 + 0.45 * Math.sin(t * st.tw + st.ph));
        ctx.fillStyle = "#e6f4ff";
        ctx.fillRect(st.x, st.y, st.r, st.r);
      }
      ctx.globalAlpha = 1;

      // Shooting star every few seconds.
      if (t > shoot.at + 1.2) {
        const r = seeded(Math.floor(t * 1000));
        shoot = { at: t + 5 + r() * 7, x: W * (0.2 + r() * 0.7), y: lake * (0.05 + r() * 0.25), dx: -(260 + r() * 200), dy: 90 + r() * 80 };
      }
      const age = t - shoot.at;
      if (age > 0 && age < 0.9) {
        const k = age / 0.9;
        const x = shoot.x + shoot.dx * k;
        const y = shoot.y + shoot.dy * k;
        const tail = ctx.createLinearGradient(x, y, x - shoot.dx * 0.18, y - shoot.dy * 0.18);
        tail.addColorStop(0, `rgba(230, 246, 255, ${0.9 * (1 - k)})`);
        tail.addColorStop(1, "rgba(230, 246, 255, 0)");
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - shoot.dx * 0.18, y - shoot.dy * 0.18);
        ctx.stroke();
      }

      drawAurora(t);

      // Fireworks (New Year): a shell every few seconds plus any launched on demand.
      const dt = lastT ? Math.min(0.1, t - lastT) : 0;
      lastT = t;
      if (cfg.fireworks && t > nextShell) {
        nextShell = t + 1.6 + Math.random() * 2.4;
        launch(W * (0.15 + Math.random() * 0.7), lake * (0.15 + Math.random() * 0.35));
      }
      if (sparks.length) {
        ctx.globalCompositeOperation = "lighter";
        for (const p of sparks) {
          p.vy += 60 * dt;
          p.vx *= 1 - 0.9 * dt;
          p.vy *= 1 - 0.9 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt * 0.55;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x - 1, p.y - 1, 2.2, 2.2);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
        sparks = sparks.filter((p) => p.life > 0);
      }
      ctx.globalCompositeOperation = "lighter";
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(glow, 0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(front, 0, 0);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      // Aurora mirrored in the ice, broken up by slow horizontal ripples.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, lake + 2, W, H - lake);
      ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.22;
      ctx.translate(0, lake * 2 + 4);
      ctx.scale(1, -0.55 * (lake / (lake - H * 0.05)));
      ctx.drawImage(glow, 0, 0, W, lake);
      ctx.restore();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 6; i++) {
        const y = lake + 8 + i * ((H - lake) / 6) + Math.sin(t * 0.5 + i) * 2;
        ctx.fillStyle = `rgba(170, 225, 255, ${0.05 + 0.03 * Math.sin(t * 0.8 + i * 1.7)})`;
        ctx.fillRect(0, y, W, 1);
      }
    };

    const resize = () => {
      ({ w: W, h: H, dpr: DPR } = fitCanvas(canvas, 1.5));
      paintStill();
      draw(performance.now() / 1000);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onFx = (e: Event) => {
      const d = (e as CustomEvent<FxDetail>).detail;
      if (d.type !== "action" || !cfg.fireworks) return;
      for (let i = 0; i < 6; i++) {
        window.setTimeout(() => launch(W * (0.1 + Math.random() * 0.8), lake * (0.1 + Math.random() * 0.4)), i * 260);
      }
    };
    window.addEventListener(FX_EVENT, onFx);

    if (prefersReducedMotion()) {
      return () => {
        ro.disconnect();
        window.removeEventListener(FX_EVENT, onFx);
      };
    }

    let acc = 0;
    const stop = runWhileVisible(canvas, (dt, t) => {
      acc += dt;
      if (acc < 1 / 30) return;
      acc = 0;
      draw(t);
    });
    return () => {
      stop();
      ro.disconnect();
      window.removeEventListener(FX_EVENT, onFx);
    };
  }, [cfg]);

  return (
    <div className="backdrop page-backdrop is-backdrop is-aurora" aria-hidden="true">
      <canvas ref={ref} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
