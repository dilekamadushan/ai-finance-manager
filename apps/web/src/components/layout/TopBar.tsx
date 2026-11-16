import { AlertsBell } from "@/features/anomalies/index.ts";
import { MobileNav } from "./MobileNav.tsx";
import { ProfileMenu } from "./ProfileMenu.tsx";

export const TopBar = () => (
  <div className="flex items-center justify-between gap-2 lg:justify-end">
    <MobileNav />
    <div className="flex items-center gap-2">
      <AlertsBell />
      <ProfileMenu />
    </div>
  </div>
);
