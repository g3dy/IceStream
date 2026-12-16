"use client";

import { AuroraScene } from "./AuroraScene";
import { HeaderGarland } from "./Garland";
import { HeaderIcicles } from "./Icicles";
import { useSiteStyle } from "./site-style";
import { WinterScene } from "./WinterScene";

/** Page backdrop for the active look. */
export function SeasonBackdrop() {
  return useSiteStyle() === "classic" ? <WinterScene /> : <AuroraScene />;
}

/** Decoration hung along the top of the page for the active look. */
export function SeasonFringe() {
  return useSiteStyle() === "classic" ? <HeaderGarland /> : <HeaderIcicles />;
}
