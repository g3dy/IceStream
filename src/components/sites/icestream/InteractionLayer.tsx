"use client";

import { useEffect } from "react";

const GLOW = ".glow-surface, .glow-mark";
const CONTROL = '[data-control]:not([data-control="none"])';

/**
 * Page-wide pointer behaviour shared by every control:
 * - glow: surfaces track the pointer through --sx/--sy and fade in via --si.
 * - press: controls get [data-pressed] while held, scaling their .press-content.
 */
export function InteractionLayer() {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-press-ready", "true");

    let lit: HTMLElement[] = [];
    let pressed: HTMLElement | null = null;

    const setSi = (el: HTMLElement, v: number) => {
      el.style.setProperty("--si", v.toFixed(3));
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = e.target instanceof Element ? e.target : null;
      const chain: HTMLElement[] = [];
      let node = target?.closest<HTMLElement>(GLOW) ?? null;
      while (node) {
        chain.push(node);
        node = node.parentElement?.closest<HTMLElement>(GLOW) ?? null;
      }
      for (const el of lit) if (!chain.includes(el)) setSi(el, 0);
      for (const el of chain) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--sx", `${e.clientX - r.left}px`);
        el.style.setProperty("--sy", `${e.clientY - r.top}px`);
        setSi(el, 1);
      }
      lit = chain;
    };

    const clearLit = () => {
      for (const el of lit) setSi(el, 0);
      lit = [];
    };

    const release = () => {
      pressed?.removeAttribute("data-pressed");
      pressed = null;
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target instanceof Element ? e.target : null;
      const control = target?.closest<HTMLElement>(CONTROL) ?? null;
      if (!control || control.matches(":disabled, [aria-disabled='true']")) return;
      pressed = control;
      control.setAttribute("data-pressed", "");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", clearLit);
    window.addEventListener("blur", clearLit);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", release, { passive: true });
    window.addEventListener("pointercancel", release, { passive: true });
    window.addEventListener("dragstart", release);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", clearLit);
      window.removeEventListener("blur", clearLit);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("dragstart", release);
    };
  }, []);

  return null;
}

/** Edge highlight layer used inside glow surfaces. */
export function GlowEdge() {
  return <span className="glow-edge" aria-hidden="true" />;
}
