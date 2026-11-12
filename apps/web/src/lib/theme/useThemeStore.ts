import { create } from "zustand";
import { applyTheme } from "./applyTheme.ts";
import type { ThemePreference } from "./types.ts";

type ThemeState = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

/** Theme lives in memory only for now; every reload starts in light. */
export const useThemeStore = create<ThemeState>((set) => ({
  preference: "light",
  setPreference: (preference) => {
    applyTheme(preference);
    set({ preference });
  },
}));
