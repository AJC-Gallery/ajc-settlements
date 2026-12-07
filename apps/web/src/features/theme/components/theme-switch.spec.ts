// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DARK_SCHEME_QUERY, THEME_ATTRIBUTE, THEME_STORAGE_KEY } from "../theme";
import { ThemeSwitch } from "./theme-switch";

const LABEL = "Dark";

function setDevice(isDark: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: isDark && query === DARK_SCHEME_QUERY,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

const page = (): HTMLElement => document.documentElement;
const theSwitch = (): HTMLElement => screen.getByRole("switch", { name: LABEL });
const switchChecked = (): Promise<HTMLElement> => screen.findByRole("switch", { name: LABEL, checked: true });

function renderSwitchOn(device: "light" | "dark"): void {
  setDevice(device === "dark");
  render(createElement(ThemeSwitch, { label: LABEL }));
}

afterEach(() => {
  cleanup();
  page().removeAttribute(THEME_ATTRIBUTE);
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("theme switch", () => {
  it("does name the switch by its visible text when rendered", () => {
    renderSwitchOn("light");
    expect(theSwitch().textContent).toBe(LABEL);
  });

  it("does start unchecked when the device is light and nothing is chosen", () => {
    renderSwitchOn("light");
    expect(theSwitch().getAttribute("aria-checked")).toBe("false");
  });

  it("does start checked when the device is dark and nothing is chosen", () => {
    renderSwitchOn("dark");
    expect(theSwitch().getAttribute("aria-checked")).toBe("true");
  });

  it("does follow the chosen theme over the device when data-theme is set", () => {
    page().setAttribute(THEME_ATTRIBUTE, "light");
    renderSwitchOn("dark");
    expect(theSwitch().getAttribute("aria-checked")).toBe("false");
  });

  it("does apply and save dark when the switch is clicked on a light page", async () => {
    renderSwitchOn("light");
    await userEvent.click(theSwitch());
    expect(page().getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(await switchChecked()).toBeTruthy();
  });

  it("does apply and save light when the switch is clicked on a dark page", async () => {
    renderSwitchOn("dark");
    await userEvent.click(theSwitch());
    expect(page().getAttribute(THEME_ATTRIBUTE)).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(theSwitch().getAttribute("aria-checked")).toBe("false");
  });

  it("does still apply the choice for this visit when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    renderSwitchOn("light");
    await userEvent.click(theSwitch());
    expect(page().getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    expect(await switchChecked()).toBeTruthy();
  });

  it("does toggle when Enter is pressed on the focused switch", async () => {
    renderSwitchOn("light");
    theSwitch().focus();
    await userEvent.keyboard("{Enter}");
    expect(page().getAttribute(THEME_ATTRIBUTE)).toBe("dark");
  });
});
