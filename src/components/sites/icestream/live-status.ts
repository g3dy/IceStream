import { PREVIEW } from "./data";
import type { LiveStatus } from "./live-context";

/** Server-side: which API keys are set. The static preview never has live data. */
export function liveStatus(): LiveStatus {
  if (PREVIEW) return { tmdb: false, watchmode: false };
  return {
    tmdb: Boolean(process.env.TMDB_READ_TOKEN || process.env.TMDB_TOKEN || process.env.TMDB_API_KEY),
    watchmode: Boolean(process.env.WATCHMODE_API_KEY),
  };
}
