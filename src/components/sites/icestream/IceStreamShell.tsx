import type { ReactNode } from "react";
import { AnnouncementProvider } from "./Announcement";
import { SiteFooter, TabBar } from "./Chrome";
import { HeaderGarland } from "./Garland";
import { InteractionLayer } from "./InteractionLayer";
import { SiteHeader } from "./SiteHeader";
import { Snowfall } from "./Snowfall";
import { TitleSheetProvider } from "./TitleSheet";
import { WinterScene } from "./WinterScene";
import { Yule } from "./Yule";

/** Page chrome shared by every IceStream route (layer order follows the source). */
export function IceStreamShell({ children }: { children: ReactNode }) {
  return (
    <TitleSheetProvider>
      <AnnouncementProvider>
        <InteractionLayer />
        <WinterScene />
        <SiteHeader />
        <TabBar />
        <Snowfall variant="page" />
        <Yule />
        <HeaderGarland />
        <main className="min-h-screen">{children}</main>
        <SiteFooter />
      </AnnouncementProvider>
    </TitleSheetProvider>
  );
}
