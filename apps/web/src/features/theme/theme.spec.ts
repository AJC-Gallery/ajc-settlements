// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { oppositeTheme, storeTheme, THEME_ATTRIBUTE, THEME_SCRIPT, THEME_STORAGE_KEY, THEMES } from "./theme";

// Runs the script text the way a browser does: as an inline script in the page. Returns what the page saw go wrong.
function runInPage(): unknown[] {
  const failures: unknown[] = [];
  const onError = (event: ErrorEvent): void => {
    failures.push(event.error);
  };
  window.addEventListener("error", onError);
  const element = document.createElement("script");
  element.textContent = THEME_SCRIPT;
  document.head.append(element);
  element.remove();
  window.removeEventListener("error", onError);
  return failures;
}

const chosenTheme = (): string | null => document.documentElement.getAttribute(THEME_ATTRIBUTE);

afterEach(() => {
  document.documentElement.removeAttribute(THEME_ATTRIBUTE);
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("theme script", () => {
  it.each(THEMES)("does set data-theme to %s when that choice is saved", (theme) => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    expect(runInPage()).toEqual([]);
    expect(chosenTheme()).toBe(theme);
  });

  it("does leave data-theme unset when nothing is saved", () => {
    expect(runInPage()).toEqual([]);
    expect(chosenTheme()).toBeNull();
  });

  it("does leave data-theme unset when the saved value is not a theme", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "blue");
    expect(runInPage()).toEqual([]);
    expect(chosenTheme()).toBeNull();
  });

  it("does stay silent and leave data-theme unset when reading storage fails", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(runInPage()).toEqual([]);
    expect(chosenTheme()).toBeNull();
  });
});

describe("storeTheme", () => {
  it("does save the choice and report it when storage works", () => {
    expect(storeTheme("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("does report that nothing was saved when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(storeTheme("dark")).toBe(false);
  });
});

describe("oppositeTheme", () => {
  it.each([
    ["light", "dark"],
    ["dark", "light"],
  ] as const)("does return the other theme when given %s", (theme, expected) => {
    expect(oppositeTheme(theme)).toBe(expected);
  });
});
