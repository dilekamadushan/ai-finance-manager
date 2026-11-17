import { BASE_CURRENCY } from "@spiich/shared";
import { DropdownMenu } from "radix-ui";
import { Check, ChevronDown } from "lucide-react";
import { THEME_OPTIONS } from "@/lib/theme/constants.ts";
import type { ThemePreference } from "@/lib/theme/types.ts";
import { useThemeStore } from "@/store/useThemeStore.ts";

export const ProfileMenu = () => {
  const preference = useThemeStore((state) => state.preference);
  const setPreference = useThemeStore((state) => state.setPreference);

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-border bg-surface py-1 pr-3 pl-1 text-sm font-medium">
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-primary text-[13px] font-semibold text-primary-fg"
        >
          DO
        </span>
        <span className="hidden sm:inline">Demo Owner</span>
        <ChevronDown aria-hidden="true" className="size-4" />
        <span className="sr-only">Open profile menu</span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-56 rounded-xl border border-border bg-surface p-1.5 text-sm text-text shadow-lg"
        >
          <DropdownMenu.Label className="px-2.5 py-2">
            <p className="font-medium">Demo Owner</p>
            <p className="text-xs text-text-muted">Demo Company · {BASE_CURRENCY}</p>
          </DropdownMenu.Label>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Label className="px-2.5 pt-2 pb-1 text-xs font-semibold tracking-wide text-text-muted uppercase">
            Theme
          </DropdownMenu.Label>
          <DropdownMenu.RadioGroup
            value={preference}
            onValueChange={(value) => setPreference(value as ThemePreference)}
          >
            {THEME_OPTIONS.map((option) => (
              <DropdownMenu.RadioItem
                key={option.value}
                value={option.value}
                className="flex min-h-10 cursor-pointer items-center justify-between rounded-lg px-2.5 outline-none data-highlighted:bg-surface-muted"
              >
                {option.label}
                <DropdownMenu.ItemIndicator>
                  <Check aria-hidden="true" className="size-4" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
