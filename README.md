# IceStream

A movie and TV discovery site with a frosted "Glacier" look and seasonal festival modes (Christmas, New Year, Valentine's, Easter, Halloween and the four seasons). Built with Next.js 16, React 19, Tailwind CSS v4 and TypeScript.

It merges two projects: the IceStream design and the features of CineVault, an earlier HTML/CSS/JS site.

## Features

- **Live catalog from TMDB:** a featured carousel, Top 10 today, Netflix Originals, trending, top rated, in theaters, airing now, acclaimed series, anime and coming soon.
- **Browse:** by genre, by streaming service, or a "See all" grid for any row, with Load more.
- **Search:** movies, TV, anime or people, with Load more.
- **Title details:** age rating, runtime, genres and a tagline. Trailers and clips play full screen.
- **Where to watch (Watchmode):** the US services that carry a title, with tags for subscription, free, rent and buy. It warns when a title is leaving a service within 30 days. "Watch on …" opens the best option.
- **Seasonal modes:** the theme follows the date and can also be chosen from the account menu. Add `?season=halloween` (or any mode) to the address to preview one.

IceStream doesn't host or stream films itself. "Watch" sends people to the licensed service that has the title.

## Setup

```bash
npm install
cp .env.example .env.local   # then add your keys
npm run dev                  # http://localhost:3000
```

| Variable | Where to get it | Used for |
|---|---|---|
| `TMDB_READ_TOKEN` (or `TMDB_API_KEY`) | [TMDB API settings](https://www.themoviedb.org/settings/api) | Everything in the catalog |
| `WATCHMODE_API_KEY` | [Watchmode](https://api.watchmode.com/) | Where to watch and Watch on … |

The keys stay on the server. The browser calls `/api/tmdb` and `/api/watchmode` (`src/app/api/[provider]/route.live.ts`), and that route adds the key. Without a TMDB key the site shows its built-in sample catalog instead.

Pages are pre-rendered, so set the keys before `npm run build`. Watchmode's free plan allows 1,000 calls a month, so where-to-watch is only looked up when a title is opened, and answers are cached for a day.

## Commands

- `npm run dev`: development server
- `npm run build` then `node .next/standalone/server.js`: production build and server
- `npm run check`: lint, type check and build
- `bash scripts/build-preview.sh`: a static, single-folder preview that uses the sample catalog

## Where things are

- `src/components/sites/icestream/`
  - `live.ts`: TMDB/Watchmode lists and helpers
  - `LiveHome.tsx`, `BrowseGrid.tsx`, `LiveSearch.tsx`, `TitleSheet.tsx`: the live features
  - `seasons.ts`, `SeasonUI.tsx`, `SeasonFx.tsx`: seasonal modes
- `src/components/sites/icestream/icestream-*.css`: styles
- `src/app/`: routes

## Credits

Catalog data and artwork from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability is from [Watchmode](https://www.watchmode.com/). The project started from the MIT-licensed [ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template).
