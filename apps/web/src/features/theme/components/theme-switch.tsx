"use client";

import { useSyncExternalStore } from "react";
import { DARK_SCHEME_QUERY, oppositeTheme, storeTheme, THEME_ATTRIBUTE, type Theme } from "../theme";
import styles from "./theme-switch.module.css";

function currentTheme(): Theme {
  const chosen = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? "dark" : "light";
}

function subscribe(notify: () => void): () => void {
  const device = window.matchMedia(DARK_SCHEME_QUERY);
  const attribute = new MutationObserver(notify);
  attribute.observe(document.documentElement, { attributes: true, attributeFilter: [THEME_ATTRIBUTE] });
  device.addEventListener("change", notify);
  return () => {
    attribute.disconnect();
    device.removeEventListener("change", notify);
  };
}

// The server cannot know the device's theme, so it renders "light"; the browser corrects it right after hydration.
const serverTheme = (): Theme => "light";

function choose(theme: Theme): void {
  document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
  storeTheme(theme);
}

export function ThemeSwitch({ label }: { readonly label: string }) {
  const theme = useSyncExternalStore(subscribe, currentTheme, serverTheme);
  return (
    <button type="button" role="switch" aria-checked={theme === "dark"} className={styles.switch} onClick={() => choose(oppositeTheme(theme))}>
      {label}
    </button>
  );
}
