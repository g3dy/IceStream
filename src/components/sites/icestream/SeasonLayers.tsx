"use client";

import { AuroraScene } from "./AuroraScene";
import { HeaderBunting, HeaderGarland } from "./Garland";
import { HeaderIcicles } from "./Icicles";
import { Particles } from "./Particles";
import { useSeason } from "./season-store";
import { WinterScene } from "./WinterScene";
import { Yule } from "./Yule";

/** Page backdrop for the active season. */
export function SeasonBackdrop() {
  const season = useSeason();
  return season.scene === "village" ? <WinterScene /> : <AuroraScene key={season.id} sky={season.sky} />;
}

/** Falling (or floating) particles behind the page content. */
export function SeasonParticles({ variant = "page", density = 1 }: { variant?: "page" | "hero"; density?: number }) {
  const season = useSeason();
  return <Particles key={season.id} kind={season.particles} variant={variant} density={density} />;
}

/** Frosted corners and big drifting flakes, cold seasons only. */
export function SeasonFrost() {
  return useSeason().frost ? <Yule /> : null;
}

/** Decoration hung along the top of the page. */
export function SeasonFringe() {
  const season = useSeason();
  switch (season.fringe) {
    case "icicles":
      return <HeaderIcicles />;
    case "lights":
      return <HeaderGarland key={season.id} colors={season.fringeColors} />;
    case "bunting":
      return <HeaderBunting colors={season.fringeColors ?? []} />;
    default:
      return null;
  }
}
