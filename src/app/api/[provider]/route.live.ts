// Server-side proxy for TMDB and Watchmode (replaces CineVault's api.php).
// The browser calls /api/tmdb?path=/trending/movie/week?language=en-US and the key is added here.
// The file is named route.live.ts so the static preview export (which has no server) leaves it out;
// next.config.ts adds "live.ts" to pageExtensions for normal builds.
import type { NextRequest } from "next/server";

const PROVIDERS = {
  tmdb: {
    base: process.env.TMDB_API_BASE || "https://api.themoviedb.org/3",
    auth(url: URL, headers: Headers) {
      if (process.env.TMDB_READ_TOKEN || process.env.TMDB_TOKEN) headers.set("Authorization", `Bearer ${process.env.TMDB_READ_TOKEN || process.env.TMDB_TOKEN}`);
      else if (process.env.TMDB_API_KEY) url.searchParams.set("api_key", process.env.TMDB_API_KEY);
      else return false;
      return true;
    },
    ttl: 60 * 60,
  },
  watchmode: {
    base: process.env.WATCHMODE_API_BASE || "https://api.watchmode.com/v1",
    auth(url: URL) {
      if (!process.env.WATCHMODE_API_KEY) return false;
      url.searchParams.set("apiKey", process.env.WATCHMODE_API_KEY);
      return true;
    },
    // Watchmode's free plan allows 1,000 calls a month: keep answers for a day.
    ttl: 60 * 60 * 24,
  },
} as const;

/** A relative API path: one leading slash, then letters, digits and - _ / . , with an optional query. */
const SAFE_PATH = /^\/[A-Za-z0-9_-][A-Za-z0-9_\-/.]*(\?[^#\s]*)?$/;

export async function GET(request: NextRequest, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  const cfg = PROVIDERS[provider as keyof typeof PROVIDERS];
  if (!cfg) return Response.json({ error: "Unknown provider" }, { status: 404 });

  const params = new URLSearchParams(request.nextUrl.searchParams);
  const path = params.get("path") ?? "";
  params.delete("path");
  if (!SAFE_PATH.test(path) || path.includes("..")) return Response.json({ error: "Bad path" }, { status: 400 });

  const base = new URL(cfg.base);
  const url = new URL(base.href.replace(/\/$/, "") + path);
  if (url.origin !== base.origin) return Response.json({ error: "Bad path" }, { status: 400 });
  for (const [k, v] of params) url.searchParams.set(k, v);

  const headers = new Headers({ Accept: "application/json" });
  if (!cfg.auth(url, headers)) return Response.json({ error: `${provider} is not configured` }, { status: 503 });

  try {
    const res = await fetch(url, { headers, next: { revalidate: cfg.ttl } });
    const body = await res.text();
    return new Response(body, {
      status: res.status,
      headers: { "Content-Type": "application/json", "Cache-Control": res.ok ? `public, max-age=300, s-maxage=${cfg.ttl}` : "no-store" },
    });
  } catch {
    return Response.json({ error: `${provider} did not respond` }, { status: 502 });
  }
}
