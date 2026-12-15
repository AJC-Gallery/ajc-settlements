// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { LANGUAGE_SWITCH_PATH } from "../../../copy/language";
import { LOCALES, type Locale } from "@ajc/contracts";
import { LANGUAGE_NAMES } from "../../../copy/locales";
import { LanguageSwitch } from "./language-switch";

// Paths are built from the file path, because the jsdom environment replaces the URL class that readFileSync expects.
const HERE = dirname(fileURLToPath(import.meta.url));
const MODULE_CSS = readFileSync(resolve(HERE, "language-switch.module.css"), "utf8");
const TOKENS_CSS = readFileSync(resolve(HERE, "../../../styles/tokens.css"), "utf8");

function renderSwitch(current: Locale, appearance?: "plain" | "pill"): void {
  render(createElement(LanguageSwitch, { current, appearance }));
}

const buttons = (): HTMLElement[] => screen.getAllByRole("button");
const declared = (css: string): Set<string> => new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((match) => match[1] ?? ""));

afterEach(cleanup);

describe("language switch markup", () => {
  it("does post the chosen language to the language route when rendered as a form", () => {
    renderSwitch("en");
    const form = screen.getByRole("group").closest("form");
    expect(form?.getAttribute("method")).toBe("post");
    expect(form?.getAttribute("action")).toBe(LANGUAGE_SWITCH_PATH);
    expect(buttons().map((button) => [button.getAttribute("name"), button.getAttribute("value")])).toEqual(
      LOCALES.map((locale) => ["locale", locale]),
    );
  });

  it.each([
    ["en", "Language"],
    ["fr", "Langue"],
  ] as const)("does name the group in the current language when the page is %s", (current, name) => {
    renderSwitch(current, "pill");
    expect(screen.getByRole("group", { name })).toBeTruthy();
  });

  it.each(LOCALES)("does mark only the current language as current when the page is %s", (current) => {
    renderSwitch(current, "pill");
    const marked = buttons().filter((button) => button.getAttribute("aria-current") === "true");
    expect(marked.map((button) => button.getAttribute("value"))).toEqual([current]);
  });

  it("does set the language of each button when rendered", () => {
    renderSwitch("en", "pill");
    expect(buttons().map((button) => button.getAttribute("lang"))).toEqual([...LOCALES]);
  });
});

describe("language switch pill look", () => {
  it("does show the short codes when the pill look is used", () => {
    renderSwitch("en", "pill");
    expect(buttons().map((button) => button.textContent)).toEqual(["EN", "FR"]);
  });

  it("does name each button by its own language when the pill look is used", () => {
    renderSwitch("en", "pill");
    expect(buttons().map((button) => button.getAttribute("aria-label"))).toEqual(LOCALES.map((locale) => LANGUAGE_NAMES[locale]));
  });

  it("does start every accessible name with its visible text when the case is ignored", () => {
    renderSwitch("fr", "pill");
    for (const button of buttons()) {
      const name = (button.getAttribute("aria-label") ?? button.textContent ?? "").toLowerCase();
      expect(name.startsWith((button.textContent ?? "").toLowerCase())).toBe(true);
    }
  });
});

describe("language switch plain look", () => {
  it("does keep the full names and no extra labels when no look is asked for", () => {
    renderSwitch("en");
    expect(buttons().map((button) => button.textContent)).toEqual(LOCALES.map((locale) => LANGUAGE_NAMES[locale]));
    expect(buttons().some((button) => button.hasAttribute("aria-label") || button.hasAttribute("class"))).toBe(false);
    expect(screen.getByRole("group").closest("form")?.hasAttribute("class")).toBe(false);
  });
});

describe("language switch styles", () => {
  it("does use no raw colour or size in the module when its text is scanned", () => {
    expect(MODULE_CSS.match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(|\d(?:px|rem|em)\b/g)).toBeNull();
  });

  it("does declare every token the module uses when both files are read", () => {
    const known = new Set([...declared(TOKENS_CSS), ...declared(MODULE_CSS)]);
    const used = [...MODULE_CSS.matchAll(/var\((--[a-z0-9-]+)/g)].map((match) => match[1] ?? "");
    expect(used.filter((name) => !known.has(name))).toEqual([]);
  });

  it("does raise the focused button above its neighbour when the focus rule is read", () => {
    expect(MODULE_CSS).toMatch(/\.option:focus-visible\s*\{[^}]*z-index:\s*1;/);
    expect(MODULE_CSS).toMatch(/\.option\s*\{[^}]*position:\s*relative;/);
  });
});
