// Third-party embed players ("Watch Now"): no API key needed, so these run straight
// from the browser. Several mirrors are offered because any one of them can be down;
// IceStream tries the first by default and lets the viewer switch if it doesn't load.
import type { MediaType } from "./live";

export type EmbedSource = {
  name: string;
  movie: (tmdbId: number) => string;
  tv: (tmdbId: number, season: number, episode: number) => string;
};

export const EMBED_SOURCES: EmbedSource[] = [
  {
    name: "VidSrc",
    movie: (id) => `https://vidsrc.to/embed/movie/${id}`,
    tv: (id, s, e) => `https://vidsrc.to/embed/tv/${id}/${s}/${e}`,
  },
  {
    name: "VidSrc.me",
    movie: (id) => `https://vidsrc.me/embed/movie?tmdb=${id}`,
    tv: (id, s, e) => `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}`,
  },
  {
    name: "2Embed",
    movie: (id) => `https://www.2embed.cc/embed/${id}`,
    tv: (id, s, e) => `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`,
  },
  {
    name: "MultiEmbed",
    movie: (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`,
    tv: (id, s, e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`,
  },
];

/** The embed URL for one source, given the title's TMDB id and (for a show) season/episode. */
export function embedUrl(source: EmbedSource, type: MediaType, id: number, season: number, episode: number): string {
  return type === "tv" ? source.tv(id, season, episode) : source.movie(id);
}
