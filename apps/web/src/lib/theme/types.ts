export type ThemePreference = "system" | "light" | "dark";

export type ThemeState = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};
