# IceStream — clone notes

Source: https://nexa.mov/ (homepage, captured December 2026, "christmas" season theme).
Rebranded as **IceStream** with an original logo; no source branding is shipped.

## Route map
| Route | Status |
| --- | --- |
| `/` | Full clone: header, hero carousel, Top 10, services rail, 16 catalog rails, footer, seasonal layers |
| `/movies`, `/shows`, `/anime`, `/library`, `/watch-party`, `/apps`, `/account`, `/settings`, `/browse/*` | "Coming soon" stubs (`src/app/[...slug]/page.tsx`) |

## Matched behaviour
- Hero: 9 s auto-advance with progress fill, pause on hover, 900 ms cross-fade, staggered blur-in copy.
- Header: glass bars, sliding nav indicator, scrolled state (garland quiets), search focus → centred bar + filter pills + results, `/` shortcut, account dropdown, notifications panel.
- Cards: hover scale 1.24 with title/rating reveal, Top 10 rank numerals, rail arrows, service tile lift, pointer glow, press scale.
- Seasonal: winter backdrop scene, page + hero snowfall, frost corners, drifting flakes, header light garland, footer snow eaves. Canvases are original re-implementations that approximate the source's look.
- Announcement modal (stored in `localStorage`), reduced-motion handling.

## Intentional differences
- No playback: Play / More Info / cards open a details dialog.
- Footer piracy disclaimer, DMCA email and Discord link were not copied; a TMDB attribution line is used instead.
- Hero/rail content is a snapshot of the source's data on capture day (the source rotates it live).

## Evidence
`docs/design-references/icestream/`: `src-*` = source, `loc-*` / `li-*` = clone (desktop 1440×900, mobile 390×844).
Computed-style check (1440 px): section headings, service tiles, hero logo, description type and footer padding are identical; full page height matches exactly (8107 px desktop, 6952 px mobile).

## Glacier look (IceStream house style)
Default look since the second pass; the clone above survives as "Classic" (account menu → Look).
- Tokens: polar navy surfaces, ice-cyan accent (`#7fdcff`), aurora gradient (`#5ef2c8 → #6ab8ff → #b38cff`).
- Backdrop: `AuroraScene` (aurora curtains, starfield, shooting stars, faceted glacier range, frozen lake reflection).
- Header/footer: `Icicles` fringe (grows in, glints, drips; hides on scroll and during search) instead of light strings.
- Type: expanded (118%) section headings with an aurora tick; gradient ICESTREAM wordmark.
- Cards: carved-ice Top 10 numerals, cyan hover glow, frosted service tiles, ice-face primary buttons.
- Files: `icestream-glacier.css`, `AuroraScene.tsx`, `Icicles.tsx`, `SeasonLayers.tsx`, `StyleSwitch.tsx`, `site-style*.ts`.
- Screenshots: `docs/design-references/icestream/glacier/`.
