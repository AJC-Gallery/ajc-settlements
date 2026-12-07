import type { Localised } from "./locales";

export const THEME_COPY = {
  // The French wording is mine and unreviewed; the owner reads it (F-P1).
  dark: { en: "Dark", fr: "Sombre" },
} as const satisfies Record<string, Localised>;
