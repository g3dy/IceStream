"use client";

import { useSyncExternalStore } from "react";
import { SEASON_KEY, SEASONS, isSeasonId, seasonForDate, type Season, type SeasonId } from "./seasons";

/** "auto" follows the calendar; anything else is a visitor's pick. */
export type SeasonChoice = SeasonId | "auto";

const EVENT = "icestream:season";

function previewParam(): SeasonId | null {
  const p = new URLSearchParams(window.location.search).get("season");
  return isSeasonId(p) ? p : null;
}

function readChoice(): SeasonChoice {
  try {
    const s = localStorage.getItem(SEASON_KEY);
    return isSeasonId(s) ? s : "auto";
  } catch {
    return "auto";
  }
}

function readActive(): SeasonId {
  const p = previewParam();
  if (p) return p;
  const c = readChoice();
  return c === "auto" ? seasonForDate(new Date()) : c;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function setSeasonChoice(choice: SeasonChoice) {
  try {
    if (choice === "auto") localStorage.removeItem(SEASON_KEY);
    else localStorage.setItem(SEASON_KEY, choice);
  } catch {
    /* private mode: the switch still applies to this page view */
  }
  // A preview param would pin the old season; drop it once the visitor chooses.
  const url = new URL(window.location.href);
  if (url.searchParams.has("season")) {
    url.searchParams.delete("season");
    window.history.replaceState(null, "", url);
  }
  document.documentElement.dataset.fest = choice === "auto" ? seasonForDate(new Date()) : choice;
  window.dispatchEvent(new Event(EVENT));
}

/** Server and first client render use winter; the boot script has already set the palette. */
const SERVER: SeasonId = "winter";

export function useSeasonId(): SeasonId {
  return useSyncExternalStore(subscribe, readActive, () => SERVER);
}

export function useSeason(): Season {
  return SEASONS[useSeasonId()];
}

export function useSeasonChoice(): SeasonChoice {
  return useSyncExternalStore(subscribe, readChoice, () => "auto");
}

/** Today's calendar season, for the "Auto" label. */
export function useCalendarSeason(): SeasonId {
  return useSyncExternalStore(subscribe, () => seasonForDate(new Date()), () => SERVER);
}

/* ------------------------------------------------------------ effects bus --- */

export type FxDetail = { type: "burst"; x: number; y: number; count?: number } | { type: "action" };
export const FX_EVENT = "icestream:fx";

export function fireFx(detail: FxDetail) {
  window.dispatchEvent(new CustomEvent<FxDetail>(FX_EVENT, { detail }));
}
