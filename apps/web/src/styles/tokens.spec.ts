import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The web copy of the design tokens must stay equal to the design source (F-P1 choice 2).
const TOKENS_COPY = new URL("./tokens.css", import.meta.url);
const TOKENS_SOURCE = new URL("../../../../design/tokens/tokens.css", import.meta.url);
const BASE_STYLES = new URL("./base.css", import.meta.url);

const read = (file: URL): string => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

const declaredTokens = (css: string): Set<string> =>
  new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((match) => match[1] ?? ""));

const usedTokens = (css: string): string[] => [...css.matchAll(/var\((--[a-z0-9-]+)/g)].map((match) => match[1] ?? "");

describe("design tokens in the web app", () => {
  it("does match the design source when line endings are normalised", () => {
    expect(read(TOKENS_COPY)).toBe(read(TOKENS_SOURCE));
  });

  it("does declare every token that base.css uses when both files are read", () => {
    const declared = declaredTokens(read(TOKENS_COPY));
    const missing = usedTokens(read(BASE_STYLES)).filter((name) => !declared.has(name));
    expect(missing).toEqual([]);
  });

  it("does use no raw colour in base.css when its text is scanned", () => {
    expect(read(BASE_STYLES).match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/g)).toBeNull();
  });
});
