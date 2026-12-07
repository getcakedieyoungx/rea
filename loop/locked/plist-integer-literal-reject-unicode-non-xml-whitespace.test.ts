import { describe, expect, it } from "vitest";

import { parsePlistIntegerLiteral } from "../../../src/domain/apple/plistNumbers.js";

/**
 * XML spells whitespace as space, tab, CR and LF only (XML 1.0 §2.3 / S
 * production). A plist integer literal is the complete text of one `<integer>`
 * element, so surrounding padding may only be XML whitespace. The current
 * helper trims with String.prototype.trim(), which also strips NBSP, U+3000,
 * U+FEFF and other Unicode spaces, silently turning text that XML never spells
 * as an integer into a number.
 */
describe("plist integer literal whitespace", () => {
  it("rejects padding made of Unicode spaces that XML does not spell", () => {
    // RED today: trim() removes NBSP and the helper returns 42n.
    expect(parsePlistIntegerLiteral("\u00a042")).toBeUndefined();
    // RED today: trim() removes the ideographic space and returns -26n.
    expect(parsePlistIntegerLiteral("-0x1a\u3000")).toBeUndefined();
    // RED today: trim() removes the BOM and returns 7n.
    expect(parsePlistIntegerLiteral("\ufeff7")).toBeUndefined();
  });

  it("still accepts XML whitespace padding and the empty-but-exact forms", () => {
    expect(parsePlistIntegerLiteral(" \t42\r\n")).toBe(42n);
    expect(parsePlistIntegerLiteral(" +12 ")).toBe(12n);
    expect(parsePlistIntegerLiteral("-0x1A")).toBe(-26n);
    expect(parsePlistIntegerLiteral("0")).toBe(0n);
    expect(parsePlistIntegerLiteral("")).toBeUndefined();
    expect(parsePlistIntegerLiteral("42\u00a0")).toBeUndefined();
  });
});