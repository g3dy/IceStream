import type { NextConfig } from "next";

/** NEXT_PUBLIC_PREVIEW=1 builds a static export for hosting as a single page (see scripts/build-preview.sh). */
const preview = process.env.NEXT_PUBLIC_PREVIEW === "1";

const nextConfig: NextConfig = preview ? { output: "export" } : { output: "standalone" };

export default nextConfig;
