/*
 * IceStream seasons.
 * The site picks a season from today's date (festivals win over the four
 * seasons) and every seasonal layer reads it: palette, sky, particles,
 * decorations along the header, logo accessory, hero greeting, the seasonal
 * banner and its interactive feature. Visitors can override it from the
 * account menu, and `?season=<id>` previews one without saving.
 *
 * This module has no React or DOM imports so the server layout can use it.
 */

export type SeasonId =
  | "winter"
  | "spring"
  | "summer"
  | "autumn"
  | "christmas"
  | "newyear"
  | "valentine"
  | "easter"
  | "halloween";

export type ParticleKind = "snow" | "petals" | "fireflies" | "leaves" | "hearts" | "bats" | "confetti";
export type FringeKind = "icicles" | "lights" | "bunting" | "none";
export type SceneKind = "village" | "sky";
export type FxKind = "blizzard" | "fireworks" | "hearts" | "flashlight" | "egghunt" | "shuffle" | "petals" | "leaves" | "fireflies";

export type SkyConfig = {
  sky: [string, string, string];
  aurora: [string, string, string] | null;
  body: { kind: "moon" | "sun"; color: string; glow: string; x: number; y: number; r: number } | null;
  far: [string, string, string];
  near: [string, string, string];
  lake: [string, string];
  stars: number;
  fireworks?: boolean;
};

export type Season = {
  id: SeasonId;
  label: string;
  /** Short greeting shown on the hero and the seasonal banner. */
  greeting: string;
  blurb: string;
  action: { label: string; fx: FxKind };
  festival: boolean;
  particles: ParticleKind;
  /** Big drifting flakes and frosted corners (cold seasons only). */
  frost: boolean;
  fringe: FringeKind;
  fringeColors?: string[];
  scene: SceneKind;
  sky: SkyConfig;
};

const NIGHT_FAR: [string, string, string] = ["#0e2036", "#152c47", "rgba(196, 226, 255, 0.22)"];
const NIGHT_NEAR: [string, string, string] = ["#06101d", "#0b1a2c", "rgba(214, 238, 255, 0.3)"];

export const SEASONS: Record<SeasonId, Season> = {
  winter: {
    id: "winter",
    label: "Winter",
    greeting: "Deep winter on IceStream",
    blurb: "Long nights, northern lights and a queue full of things to watch.",
    action: { label: "Let it snow", fx: "blizzard" },
    festival: false,
    particles: "snow",
    frost: true,
    fringe: "icicles",
    scene: "sky",
    sky: {
      sky: ["#02060d", "#061325", "#0c2540"],
      aurora: ["rgba(94, 242, 200, 0.95)", "rgba(106, 184, 255, 0.85)", "rgba(179, 140, 255, 0.7)"],
      body: null,
      far: NIGHT_FAR,
      near: NIGHT_NEAR,
      lake: ["rgba(16, 44, 72, 0.92)", "rgba(4, 10, 20, 0.98)"],
      stars: 1,
    },
  },
  spring: {
    id: "spring",
    label: "Spring",
    greeting: "Spring is thawing on IceStream",
    blurb: "The ice is breaking up and new seasons are dropping every week.",
    action: { label: "Shake the blossom", fx: "petals" },
    festival: false,
    particles: "petals",
    frost: false,
    fringe: "none",
    scene: "sky",
    sky: {
      sky: ["#0a1024", "#1b2752", "#3a4f86"],
      aurora: ["rgba(126, 232, 166, 0.7)", "rgba(255, 168, 214, 0.55)", "rgba(140, 200, 255, 0.55)"],
      body: { kind: "moon", color: "#fff6ee", glow: "rgba(255, 220, 240, 0.35)", x: 0.78, y: 0.2, r: 26 },
      far: ["#1d2d52", "#273c68", "rgba(220, 240, 255, 0.18)"],
      near: ["#0d1830", "#16264a", "rgba(200, 255, 220, 0.12)"],
      lake: ["rgba(30, 52, 96, 0.9)", "rgba(8, 14, 30, 0.98)"],
      stars: 0.6,
    },
  },
  summer: {
    id: "summer",
    label: "Summer",
    greeting: "Midnight sun on IceStream",
    blurb: "Warm nights, open windows and a sky that never quite goes dark.",
    action: { label: "Wake the fireflies", fx: "fireflies" },
    festival: false,
    particles: "fireflies",
    frost: false,
    fringe: "none",
    scene: "sky",
    sky: {
      sky: ["#140d2e", "#5a2a5e", "#e0784e"],
      aurora: null,
      body: { kind: "sun", color: "#ffd38a", glow: "rgba(255, 160, 90, 0.55)", x: 0.66, y: 0.6, r: 46 },
      far: ["#3a1f45", "#4e2a55", "rgba(255, 200, 160, 0.16)"],
      near: ["#1a0f24", "#26162f", "rgba(255, 190, 150, 0.1)"],
      lake: ["rgba(120, 60, 80, 0.85)", "rgba(20, 10, 24, 0.98)"],
      stars: 0.25,
    },
  },
  autumn: {
    id: "autumn",
    label: "Autumn",
    greeting: "Autumn evenings on IceStream",
    blurb: "Leaves are falling and the big new shows are back.",
    action: { label: "Rake the leaves", fx: "leaves" },
    festival: false,
    particles: "leaves",
    frost: false,
    fringe: "none",
    scene: "sky",
    sky: {
      sky: ["#090a16", "#1c1830", "#4a2f3a"],
      aurora: null,
      body: { kind: "moon", color: "#ffe3b0", glow: "rgba(255, 170, 90, 0.35)", x: 0.22, y: 0.22, r: 30 },
      far: ["#2a2030", "#3a2a3a", "rgba(255, 210, 170, 0.12)"],
      near: ["#120e18", "#1c1622", "rgba(255, 200, 150, 0.08)"],
      lake: ["rgba(60, 40, 50, 0.9)", "rgba(10, 8, 14, 0.98)"],
      stars: 0.8,
    },
  },
  christmas: {
    id: "christmas",
    label: "Christmas",
    greeting: "Merry Christmas from IceStream",
    blurb: "The village is lit, the train is running and the holiday films are in.",
    action: { label: "Make it snow", fx: "blizzard" },
    festival: true,
    particles: "snow",
    frost: true,
    fringe: "lights",
    fringeColors: ["red", "green"],
    scene: "village",
    sky: {
      sky: ["#02060d", "#061325", "#0c2540"],
      aurora: ["rgba(255, 107, 107, 0.6)", "rgba(86, 214, 150, 0.8)", "rgba(255, 210, 122, 0.45)"],
      body: null,
      far: NIGHT_FAR,
      near: NIGHT_NEAR,
      lake: ["rgba(16, 44, 72, 0.92)", "rgba(4, 10, 20, 0.98)"],
      stars: 1,
    },
  },
  newyear: {
    id: "newyear",
    label: "New Year",
    greeting: "Happy New Year from IceStream",
    blurb: "Countdown's over. Here's to a year of great watching.",
    action: { label: "Launch fireworks", fx: "fireworks" },
    festival: true,
    particles: "confetti",
    frost: true,
    fringe: "lights",
    fringeColors: ["amber", "white"],
    scene: "sky",
    sky: {
      sky: ["#03040c", "#0b0f26", "#1a2048"],
      aurora: ["rgba(255, 210, 122, 0.55)", "rgba(180, 150, 255, 0.6)", "rgba(120, 200, 255, 0.5)"],
      body: null,
      far: NIGHT_FAR,
      near: NIGHT_NEAR,
      lake: ["rgba(20, 30, 70, 0.92)", "rgba(4, 6, 18, 0.98)"],
      stars: 1.2,
      fireworks: true,
    },
  },
  valentine: {
    id: "valentine",
    label: "Valentine's",
    greeting: "Happy Valentine's Day from IceStream",
    blurb: "Date night sorted: romance, rom-coms and something to share.",
    action: { label: "Send some love", fx: "hearts" },
    festival: true,
    particles: "hearts",
    frost: false,
    fringe: "lights",
    fringeColors: ["pink", "red"],
    scene: "sky",
    sky: {
      sky: ["#0c0614", "#2a0f2e", "#5a1f45"],
      aurora: ["rgba(255, 122, 168, 0.8)", "rgba(255, 170, 200, 0.5)", "rgba(190, 120, 255, 0.55)"],
      body: { kind: "moon", color: "#ffe6f0", glow: "rgba(255, 140, 190, 0.4)", x: 0.8, y: 0.18, r: 24 },
      far: ["#2a1230", "#3a1a40", "rgba(255, 200, 230, 0.16)"],
      near: ["#140818", "#1e0c24", "rgba(255, 190, 220, 0.1)"],
      lake: ["rgba(70, 24, 60, 0.9)", "rgba(12, 4, 14, 0.98)"],
      stars: 0.9,
    },
  },
  easter: {
    id: "easter",
    label: "Easter",
    greeting: "Happy Easter from IceStream",
    blurb: "Six eggs are hidden around the page. Can you find them all?",
    action: { label: "Start the egg hunt", fx: "egghunt" },
    festival: true,
    particles: "petals",
    frost: false,
    fringe: "bunting",
    fringeColors: ["#ffb3c7", "#ffe48a", "#9ee6c1", "#a9c8ff", "#d6b6ff"],
    scene: "sky",
    sky: {
      sky: ["#0d1230", "#2b3570", "#7a7fc0"],
      aurora: ["rgba(190, 160, 255, 0.6)", "rgba(158, 230, 193, 0.6)", "rgba(255, 179, 199, 0.5)"],
      body: { kind: "moon", color: "#fffbea", glow: "rgba(255, 240, 200, 0.4)", x: 0.24, y: 0.2, r: 28 },
      far: ["#2a3570", "#36438a", "rgba(240, 240, 255, 0.2)"],
      near: ["#141a40", "#1e2756", "rgba(210, 255, 230, 0.14)"],
      lake: ["rgba(50, 60, 120, 0.9)", "rgba(10, 12, 34, 0.98)"],
      stars: 0.5,
    },
  },
  halloween: {
    id: "halloween",
    label: "Halloween",
    greeting: "Happy Halloween from IceStream",
    blurb: "Lights off, volume up. Dare to browse by flashlight?",
    action: { label: "Lights out", fx: "flashlight" },
    festival: true,
    particles: "bats",
    frost: false,
    fringe: "lights",
    fringeColors: ["orange", "purple"],
    scene: "sky",
    sky: {
      sky: ["#05030a", "#150a22", "#3a1630"],
      aurora: null,
      body: { kind: "moon", color: "#ffd9a0", glow: "rgba(255, 140, 50, 0.45)", x: 0.76, y: 0.26, r: 58 },
      far: ["#1a0f24", "#241433", "rgba(255, 170, 90, 0.08)"],
      near: ["#0a0610", "#120a1a", "rgba(255, 150, 60, 0.06)"],
      lake: ["rgba(40, 16, 36, 0.92)", "rgba(6, 3, 8, 0.98)"],
      stars: 0.7,
    },
  },
};

export const SEASON_ORDER: SeasonId[] = ["winter", "spring", "summer", "autumn", "christmas", "newyear", "valentine", "easter", "halloween"];

/** Easter Sunday (Gregorian) via the anonymous Meeus/Jones/Butcher algorithm. */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const DAY = 86400000;

/** The season for a calendar date (northern hemisphere seasons). */
export function seasonForDate(now: Date): SeasonId {
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const md = m * 100 + d;
  const today = new Date(y, now.getMonth(), d).getTime();

  if (md >= 1231 || md <= 102) return "newyear";
  if (md >= 1201) return "christmas";
  if (md >= 1017 && md <= 1101) return "halloween";
  if (md >= 207 && md <= 214) return "valentine";
  const easter = easterSunday(y).getTime();
  if (today >= easter - 7 * DAY && today <= easter + DAY) return "easter";

  if (m === 12 || m <= 2) return "winter";
  if (m <= 5) return "spring";
  if (m <= 8) return "summer";
  return "autumn";
}

export const isSeasonId = (v: unknown): v is SeasonId => typeof v === "string" && v in SEASONS;

export const SEASON_KEY = "icestream:season";

/**
 * Runs before first paint: resolves the season (preview param, then saved
 * choice, then today's date) and stamps it on <html data-fest> so the palette
 * never flashes. Self-contained: it mirrors seasonForDate() above.
 */
export const SEASON_BOOT_SCRIPT = `(function(){try{var ok=${JSON.stringify(SEASON_ORDER)};var p=new URLSearchParams(location.search).get("season");var s=null;try{s=localStorage.getItem(${JSON.stringify(SEASON_KEY)})}catch(e){}
function easter(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da).getTime()}
function byDate(n){var y=n.getFullYear(),m=n.getMonth()+1,d=n.getDate(),md=m*100+d,t=new Date(y,m-1,d).getTime(),E=easter(y),D=864e5;if(md>=1231||md<=102)return"newyear";if(md>=1201)return"christmas";if(md>=1017&&md<=1101)return"halloween";if(md>=207&&md<=214)return"valentine";if(t>=E-7*D&&t<=E+D)return"easter";if(m===12||m<=2)return"winter";if(m<=5)return"spring";if(m<=8)return"summer";return"autumn"}
document.documentElement.dataset.fest=ok.indexOf(p)>-1?p:ok.indexOf(s)>-1?s:byDate(new Date())}catch(e){}})()`;
