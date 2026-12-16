import type { Metadata, Viewport } from "next";
import { IceStreamShell } from "@/components/sites/icestream/IceStreamShell";
import { liveStatus } from "@/components/sites/icestream/live-status";
import { SEASON_BOOT_SCRIPT } from "@/components/sites/icestream/seasons";
import "./globals.css";

export const metadata: Metadata = {
  title: "IceStream",
  description: "Browse trending movies, TV shows and anime — top 10 today, new in theaters, and what's airing now.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "IceStream" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#040a14",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="violet" data-season="glacier" data-fest="winter" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SEASON_BOOT_SCRIPT }} />
        <link rel="preload" href={`${process.env.NEXT_PUBLIC_PREVIEW === "1" ? "" : "/"}sites/icestream/fonts/mona-sans-latin.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://image.tmdb.org" />
      </head>
      <body>
        <IceStreamShell live={liveStatus()}>{children}</IceStreamShell>
      </body>
    </html>
  );
}
