import type { Metadata, Viewport } from "next";
import { IceStreamShell } from "@/components/sites/icestream/IceStreamShell";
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
  themeColor: "#0c0c0e",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="violet" data-season="christmas" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/sites/icestream/fonts/mona-sans-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://image.tmdb.org" />
      </head>
      <body>
        <IceStreamShell>{children}</IceStreamShell>
      </body>
    </html>
  );
}
