export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** The one localStorage key. Changing it makes every person's saved choice be forgotten once. */
export const THEME_STORAGE_KEY = "assets-theme";

/** Set on <html> only after a person has chosen; without it the device's own theme applies (INTEGRATION section 2). */
export const THEME_ATTRIBUTE = "data-theme";

export const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

export function oppositeTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

/** Reports whether the choice was saved. Blocked storage (private mode, policy) is not an error: the choice still applies for this visit. */
export function storeTheme(theme: Theme): boolean {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}

const asText = (value: string): string => JSON.stringify(value);
const savedValueIsATheme = THEMES.map((theme) => `t===${asText(theme)}`).join("||");

/** Runs in <head> before the first paint, so a saved choice never flashes the other theme. Plain text on purpose: it must not wait for any bundle. */
export const THEME_SCRIPT =
  `try{var t=localStorage.getItem(${asText(THEME_STORAGE_KEY)});` +
  `if(${savedValueIsATheme}){document.documentElement.setAttribute(${asText(THEME_ATTRIBUTE)},t)}}catch(e){}`;
