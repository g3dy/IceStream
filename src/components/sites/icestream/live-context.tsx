"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, titlesOf, LISTS, type LiveTitle } from "./live";

/** Which live services are configured on the server (read at build time, see liveStatus()). */
export type LiveStatus = { tmdb: boolean; watchmode: boolean };

const LiveCtx = createContext<LiveStatus>({ tmdb: false, watchmode: false });

export function LiveProvider({ status, children }: { status: LiveStatus; children: ReactNode }) {
  return <LiveCtx.Provider value={status}>{children}</LiveCtx.Provider>;
}

export const useLive = () => useContext(LiveCtx);

export type ListState = { items: LiveTitle[]; status: "loading" | "ready" | "error" };

/** First page of a named list (see LISTS), as titles with artwork. */
export function useList(key: string, need: "poster" | "backdrop" = "poster"): ListState {
  const [state, setState] = useState<{ key: string; value: ListState }>({ key: "", value: { items: [], status: "loading" } });
  useEffect(() => {
    const def = LISTS[key];
    if (!def) return;
    let alive = true;
    api<Parameters<typeof titlesOf>[0]>("tmdb", def.path(1))
      .then((page) => alive && setState({ key, value: { items: titlesOf(page, def.type, need), status: "ready" } }))
      .catch(() => alive && setState({ key, value: { items: [], status: "error" } }));
    return () => {
      alive = false;
    };
  }, [key, need]);
  return state.key === key ? state.value : { items: [], status: "loading" };
}
