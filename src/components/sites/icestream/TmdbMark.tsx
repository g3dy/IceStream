import { PREVIEW } from "./data";
/** TMDB attribution mark shown beside TMDB ratings. */
export function TmdbMark({ height = 15 }: { height?: number }) {
  return (
    <img
      src={`${PREVIEW ? "" : "/"}sites/icestream/tmdb.svg`}
      alt="TMDB"
      draggable={false}
      decoding="async"
      style={{ height: `${height}px`, width: "auto", display: "block", aspectRatio: "190.24 / 81.52" }}
    />
  );
}
