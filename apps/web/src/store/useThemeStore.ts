import { create } from "zustand";
import { applyTheme } from "@/lib/theme/applyTheme.ts";
import type { ThemeState } from "@/lib/theme/types.ts";

/** Theme lives in memory only for now; every reload starts in light. */
export const useThemeStore = create<ThemeState>((set) => ({
  preference: "light",
  setPreference: (preference) => {
    applyTheme(preference);
    set({ preference });
  },
}));
