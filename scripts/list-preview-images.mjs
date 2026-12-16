// Prints the image URLs the static preview needs, one per line.
import { readFileSync } from "node:fs";

const src = (f) => readFileSync(new URL(`../src/components/sites/icestream/${f}`, import.meta.url), "utf8");
const urls = new Set();
const add = (path, size) => {
  if (!path) return;
  urls.add(/^https?:/.test(path) ? path : `https://image.tmdb.org/t/p/${size}/${path.replace(/^\//, "")}`);
};
const grab = (text, key) => [...text.matchAll(new RegExp(`"${key}":\\s*"([^"]+)"`, "g"))].map((m) => m[1]);

const data = src("data.ts");
const slides = data.slice(data.indexOf("export const SLIDES"), data.indexOf("export const SERVICES"));
grab(slides, "backdrop").forEach((p) => add(p, "w1280"));
grab(slides, "logo").forEach((p) => add(p, "w500"));
const services = data.slice(data.indexOf("export const SERVICES"), data.indexOf("export const RAILS"));
grab(services, "logo").forEach((p) => add(p, "w185"));
grab(data.slice(data.indexOf("export const RAILS")), "poster").forEach((p) => add(p, "w342"));
grab(src("picker-data.ts"), "poster").forEach((p) => add(p, "w342"));
console.log([...urls].join("\n"));
