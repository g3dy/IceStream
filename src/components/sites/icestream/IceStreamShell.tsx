import type { ReactNode } from "react";
import { AnnouncementProvider } from "./Announcement";
import { SiteFooter, TabBar } from "./Chrome";
import { InteractionLayer } from "./InteractionLayer";
import { PreviewGuard } from "./PreviewGuard";
import { SeasonExtras } from "./SeasonFx";
import { SeasonBackdrop, SeasonFringe, SeasonFrost, SeasonParticles } from "./SeasonLayers";
import { SiteHeader } from "./SiteHeader";
import { TitleSheetProvider } from "./TitleSheet";

/** Page chrome shared by every IceStream route (layer order follows the source). */
export function IceStreamShell({ children }: { children: ReactNode }) {
  return (
    <TitleSheetProvider>
      <AnnouncementProvider>
        <InteractionLayer />
        <SeasonBackdrop />
        <SiteHeader />
        <TabBar />
        <SeasonParticles />
        <SeasonFrost />
        <SeasonFringe />
        <main className="min-h-screen">{children}</main>
        <SiteFooter />
        <SeasonExtras />
        <PreviewGuard />
      </AnnouncementProvider>
    </TitleSheetProvider>
  );
}
