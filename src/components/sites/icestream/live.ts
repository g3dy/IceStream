// Live catalog: TMDB (titles, artwork, trailers) and Watchmode (where to watch),
// fetched through this app's own /api/<provider> route so the API keys stay on the server.
import type { Title } from "./data";

export type MediaType = "movie" | "tv";

/** Raw TMDB list item (movie, show or person, depending on the endpoint). */
export type TmdbItem = {
  id: number;
  media_type?: "movie" | "tv" | "person";
  title?: string;
  name?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  profile_path?: string | null;
  overview?: string;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  original_language?: string;
  adult?: boolean;
  known_for?: TmdbItem[];
};
export type TmdbPage = { page?: number; total_pages?: number; results?: TmdbItem[] };

export type Video = { key: string; name: string; site: string; type: string; official?: boolean };
export type Details = {
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  genres?: { id: number; name: string }[];
  tagline?: string;
  overview?: string;
  videos?: { results?: Video[] };
  release_dates?: { results?: { iso_3166_1: string; release_dates: { certification: string }[] }[] };
  content_ratings?: { results?: { iso_3166_1: string; rating: string }[] };
  images?: { logos?: { file_path: string; iso_639_1: string | null }[] };
};

/** One Watchmode source (a service offering the title). */
export type Source = { source_id: number; name: string; type: "sub" | "free" | "rent" | "buy" | "tve" | string; web_url?: string; region?: string; leaving?: number | null };

/* ---------------------------------------------------------------- fetch --- */

const cache = new Map<string, Promise<unknown>>();

/** GET /api/<provider>?path=… , cached for the page's lifetime. Rejects on HTTP errors. */
export function api<T>(provider: "tmdb" | "watchmode", path: string, params: Record<string, string | number> = {}): Promise<T> {
  const query = new URLSearchParams({ path, ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) });
  const url = `/api/${provider}?${query}`;
  let hit = cache.get(url) as Promise<T> | undefined;
  if (!hit) {
    hit = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${provider} request failed (${r.status})`);
      return r.json() as Promise<T>;
    });
    hit.catch(() => cache.delete(url));
    cache.set(url, hit);
  }
  return hit;
}

/* -------------------------------------------------------------- mapping --- */

export type LiveTitle = Title & { id: number; type: MediaType; backdrop: string | null; overview: string; genreIds: number[] };

export const yearOf = (m: TmdbItem) => (m.release_date || m.first_air_date || "").slice(0, 4);
export const scoreOf = (m: TmdbItem) => (m.vote_average ? m.vote_average.toFixed(1) : null);

export function toTitle(m: TmdbItem, fallbackType: MediaType = "movie"): LiveTitle {
  const type: MediaType = m.media_type === "tv" || m.media_type === "movie" ? m.media_type : fallbackType;
  return {
    id: m.id,
    type,
    title: m.title || m.name || "",
    year: yearOf(m),
    rating: scoreOf(m),
    poster: m.poster_path ?? null,
    backdrop: m.backdrop_path ?? null,
    overview: m.overview ?? "",
    genreIds: m.genre_ids ?? [],
  };
}

/** Titles from a list page: no people, nothing without artwork, no duplicates. */
export function titlesOf(page: TmdbPage, type: MediaType, need: "poster" | "backdrop" = "poster"): LiveTitle[] {
  const seen = new Set<string>();
  const out: LiveTitle[] = [];
  for (const m of page.results ?? []) {
    if (m.media_type === "person") continue;
    const t = toTitle(m, type);
    const key = `${t.type}:${t.id}`;
    if (seen.has(key) || !(need === "poster" ? t.poster : t.backdrop)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
}

/* ---------------------------------------------------------------- lists --- */

/** TMDB watch-provider ids (US) for the "Browse by service" logos. */
export const PROVIDERS: Record<string, { id: number; name: string }> = {
  netflix: { id: 8, name: "Netflix" },
  "prime-video": { id: 9, name: "Prime Video" },
  "disney-plus": { id: 337, name: "Disney+" },
  "hbo-max": { id: 1899, name: "HBO Max" },
  hulu: { id: 15, name: "Hulu" },
  "apple-tv": { id: 350, name: "Apple TV" },
  "paramount-plus": { id: 531, name: "Paramount+" },
  peacock: { id: 386, name: "Peacock" },
  crunchyroll: { id: 283, name: "Crunchyroll" },
};

/** TMDB movie genres (ids are fixed by TMDB). */
export const GENRES: { id: number; name: string }[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

export const genreSlug = (g: { id: number; name: string }) => `genre-${g.id}-${g.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

export type ListDef = { title: string; type: MediaType; path: (page: number) => string; mixed?: boolean };

const EN = "language=en-US";
const ANIME = "with_genres=16&with_original_language=ja";

/** Every list the site can show, keyed by the slug used in /browse/<slug> (and /movies, /shows, /anime). */
export const LISTS: Record<string, ListDef> = {
  "top-10": { title: "Top 10 Today", type: "movie", mixed: true, path: (p) => `/trending/all/day?${EN}&page=${p}` },
  "trending-week": { title: "Trending This Week", type: "movie", path: (p) => `/trending/movie/week?${EN}&page=${p}` },
  "netflix-originals": { title: "Netflix Originals", type: "tv", path: (p) => `/discover/tv?with_networks=213&${EN}&sort_by=popularity.desc&page=${p}` },
  "top-rated": { title: "Top Rated", type: "movie", path: (p) => `/movie/top_rated?${EN}&page=${p}` },
  "in-theatres": { title: "In Theaters Now", type: "movie", path: (p) => `/movie/now_playing?${EN}&region=US&page=${p}` },
  "airing-now": { title: "Currently Airing", type: "tv", path: (p) => `/tv/on_the_air?${EN}&page=${p}` },
  "acclaimed-series": { title: "Critically Acclaimed Series", type: "tv", path: (p) => `/tv/top_rated?${EN}&page=${p}` },
  upcoming: { title: "Coming Soon", type: "movie", path: (p) => `/movie/upcoming?${EN}&region=US&page=${p}` },
  "anime-trending": { title: "Trending Anime", type: "tv", path: (p) => `/discover/tv?${ANIME}&${EN}&sort_by=popularity.desc&page=${p}` },
  movies: { title: "Popular Movies", type: "movie", path: (p) => `/movie/popular?${EN}&page=${p}` },
  shows: { title: "Popular Shows", type: "tv", path: (p) => `/tv/popular?${EN}&page=${p}` },
  anime: { title: "Anime", type: "tv", path: (p) => `/discover/tv?${ANIME}&${EN}&sort_by=popularity.desc&page=${p}` },
  ...Object.fromEntries(
    Object.entries(PROVIDERS).map(([slug, p]) => [
      slug,
      { title: `Popular on ${p.name}`, type: "movie", path: (page: number) => `/discover/movie?with_watch_providers=${p.id}&watch_region=US&${EN}&sort_by=popularity.desc&page=${page}` } satisfies ListDef,
    ]),
  ),
  ...Object.fromEntries(
    GENRES.map((g) => [genreSlug(g), { title: g.name, type: "movie", path: (p: number) => `/discover/movie?with_genres=${g.id}&${EN}&sort_by=popularity.desc&page=${p}` } satisfies ListDef]),
  ),
};

/** Slugs for the routes that show a list (pre-rendered by the catch-all page). */
export const LIST_ROUTES: string[][] = [
  ["movies"],
  ["shows"],
  ["anime"],
  ...Object.keys(LISTS)
    .filter((k) => !["movies", "shows", "anime"].includes(k))
    .map((k) => ["browse", k]),
];

export function listForSlug(slug: string[]): string | null {
  const key = slug.length === 1 ? slug[0] : slug[0] === "browse" && slug.length === 2 ? slug[1] : null;
  if (!key || !(key in LISTS)) return null;
  if (slug.length === 1 && !["movies", "shows", "anime"].includes(key)) return null;
  return key;
}

/* -------------------------------------------------------- title details --- */

/** Details, trailers, age rating and logo for one title (a single TMDB call). */
export function details(id: number, type: MediaType) {
  const extra = type === "tv" ? "videos,content_ratings,images" : "videos,release_dates,images";
  return api<Details>("tmdb", `/${type}/${id}?${EN}&append_to_response=${extra}&include_image_language=en,null`);
}

export function certOf(d: Details, type: MediaType): string {
  if (type === "tv") return d.content_ratings?.results?.find((r) => r.iso_3166_1 === "US")?.rating ?? "";
  const us = d.release_dates?.results?.find((r) => r.iso_3166_1 === "US");
  return us?.release_dates.map((r) => r.certification).find(Boolean) ?? "";
}

export function runtimeOf(d: Details, type: MediaType): string {
  if (type === "tv") return d.number_of_seasons ? `${d.number_of_seasons} season${d.number_of_seasons === 1 ? "" : "s"}` : "";
  const m = d.runtime ?? 0;
  return m ? `${Math.floor(m / 60) ? `${Math.floor(m / 60)}h ` : ""}${m % 60}m` : "";
}

export function trailersOf(d: Details): Video[] {
  const rank = (v: Video) => (v.type === "Trailer" ? 0 : v.type === "Teaser" ? 1 : 2) - (v.official ? 0.5 : 0);
  return (d.videos?.results ?? [])
    .filter((v) => v.site === "YouTube" && ["Trailer", "Teaser", "Clip"].includes(v.type))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 6);
}

export function logoOf(d: Details): string | null {
  const logos = d.images?.logos ?? [];
  return (logos.find((l) => l.iso_639_1 === "en") ?? logos[0])?.file_path ?? null;
}

/* -------------------------------------------------------- where to watch --- */

/** Watchmode sources for a TMDB title, best first (subscription, free, live TV, rent, buy), one per service. */
export async function whereToWatch(id: number, type: MediaType): Promise<Source[]> {
  const found = await api<{ title_results?: { id: number }[] }>("watchmode", "/search/", {
    search_field: type === "tv" ? "tmdb_tv_id" : "tmdb_movie_id",
    search_value: id,
  });
  const wmId = found.title_results?.[0]?.id;
  if (!wmId) return [];
  const sources = await api<Source[]>("watchmode", `/title/${wmId}/sources/`, { regions: "US" });
  if (!Array.isArray(sources)) return [];
  const order = ["sub", "free", "tve", "rent", "buy"];
  const seen = new Set<number>();
  return [...sources]
    .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
    .filter((s) => {
      if (seen.has(s.source_id) || !s.web_url) return false;
      seen.add(s.source_id);
      return true;
    });
}

export const SOURCE_TYPE: Record<string, string> = { sub: "Subscription", free: "Free", rent: "Rent", buy: "Buy", tve: "Live TV" };

/** Days until a source leaves the service, when that is within 30 days. */
export function leavingIn(s: Source): number | null {
  if (!s.leaving) return null;
  const days = Math.ceil((s.leaving * 1000 - Date.now()) / 86_400_000);
  return days > 0 && days <= 30 ? days : null;
}
