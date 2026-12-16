import type { NextConfig } from "next";

/** NEXT_PUBLIC_PREVIEW=1 builds a static export for hosting as a single page (see scripts/build-preview.sh). */
const preview = process.env.NEXT_PUBLIC_PREVIEW === "1";

// Server-only files (the TMDB/Watchmode proxy) end in .live.ts and are left out of the static export.
const pageExtensions = preview ? ["tsx", "ts"] : ["tsx", "ts", "live.ts"];

const nextConfig: NextConfig = preview ? { output: "export", pageExtensions } : { output: "standalone", pageExtensions };

export default nextConfig;
