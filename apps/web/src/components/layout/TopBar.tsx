import { Bell } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import { MobileNav } from "./MobileNav.tsx";
import { ProfileMenu } from "./ProfileMenu.tsx";

export const TopBar = () => (
  <div className="flex items-center justify-between gap-2 lg:justify-end">
    <MobileNav />
    <div className="flex items-center gap-2">
      <Button variant="secondary" size="icon" aria-label="Notifications" className="rounded-full">
        <Bell aria-hidden="true" className="size-5" />
      </Button>
      <ProfileMenu />
    </div>
  </div>
);
