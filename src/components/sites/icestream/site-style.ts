"use client";

import { useSyncExternalStore } from "react";
import { STYLE_KEY } from "./site-style-boot";

/**
 * IceStream ships two looks:
 *  - "glacier": the IceStream house style (default)
 *  - "classic": the original winter-holiday look
 * The choice lives in localStorage and on <html data-season>, which the CSS keys off.
 */
export type SiteStyle = "glacier" | "classic";

export { STYLE_KEY };
export const DEFAULT_STYLE: SiteStyle = "glacier";
const EVENT = "icestream:style";

/** Maps a style to the html[data-season] value its CSS is written against. */
export const seasonFor = (s: SiteStyle) => (s === "classic" ? "christmas" : "glacier");

function read(): SiteStyle {
  try {
    return localStorage.getItem(STYLE_KEY) === "classic" ? "classic" : "glacier";
  } catch {
    return DEFAULT_STYLE;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function setSiteStyle(s: SiteStyle) {
  try {
    localStorage.setItem(STYLE_KEY, s);
  } catch {
    /* private mode: still switch for this page view */
  }
  document.documentElement.dataset.season = seasonFor(s);
  window.dispatchEvent(new Event(EVENT));
}

export function useSiteStyle(): SiteStyle {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_STYLE);
}

