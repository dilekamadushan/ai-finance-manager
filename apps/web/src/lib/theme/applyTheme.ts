import type { ThemePreference } from "./types.ts";

export const applyTheme = (preference: ThemePreference) => {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = preference === "dark" || (preference === "system" && prefersDark);

  document.documentElement.classList.toggle("dark", dark);
};
