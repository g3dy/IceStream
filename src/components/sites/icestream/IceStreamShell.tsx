import type { ReactNode } from "react";
import { AnnouncementProvider } from "./Announcement";
import { SiteFooter, TabBar } from "./Chrome";
import { InteractionLayer } from "./InteractionLayer";
import { SeasonBackdrop, SeasonFringe } from "./SeasonLayers";
import { SiteHeader } from "./SiteHeader";
import { Snowfall } from "./Snowfall";
import { TitleSheetProvider } from "./TitleSheet";
import { Yule } from "./Yule";

/** Page chrome shared by every IceStream route (layer order follows the source). */
export function IceStreamShell({ children }: { children: ReactNode }) {
  return (
    <TitleSheetProvider>
      <AnnouncementProvider>
        <InteractionLayer />
        <SeasonBackdrop />
        <SiteHeader />
        <TabBar />
        <Snowfall variant="page" />
        <Yule />
        <SeasonFringe />
        <main className="min-h-screen">{children}</main>
        <SiteFooter />
      </AnnouncementProvider>
    </TitleSheetProvider>
  );
}
