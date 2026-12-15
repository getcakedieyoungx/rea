import { describe, expect, it } from "vitest";

import { parsePlistIntegerLiteral } from "../../../src/domain/apple/plistNumbers.js";

/**
 * XML spells whitespace as space, tab, CR and LF only (XML 1.0 §2.3, S
 * production), and an `<integer>` element's literal is exactly its text, so
 * padding may only be XML whitespace. The helper trims with
 * String.prototype.trim(), whose WhiteSpace/LineTerminator set also covers
 * VT (U+000B), FF (U+000C), LINE SEPARATOR (U+2028) and PARAGRAPH SEPARATOR
 * (U+2029). Those characters are not even legal in an XML 1.0 document, so text
 * padded with them must not become an integer.
 */
describe("plist integer literal control padding", () => {
  it("rejects padding XML never spells as whitespace", () => {
    // RED today: trim() drops the vertical tab and the helper returns 42n.
    expect(parsePlistIntegerLiteral("\u000b42")).toBeUndefined();
    // RED today: trim() drops the form feed and the helper returns -7n.
    expect(parsePlistIntegerLiteral("\u000c-7")).toBeUndefined();
    // RED today: trim() drops the line separator and the helper returns 26n.
    expect(parsePlistIntegerLiteral("0x1a\u2028")).toBeUndefined();
    // RED today: trim() drops the paragraph separator and the helper returns 0n.
    expect(parsePlistIntegerLiteral("\u2029 0 \u2029")).toBeUndefined();
  });

  it("keeps accepting XML whitespace padding around exact literals", () => {
    expect(parsePlistIntegerLiteral(" \t42\r\n")).toBe(42n);
    expect(parsePlistIntegerLiteral("\n-0x1A\t")).toBe(-26n);
    expect(parsePlistIntegerLiteral("+12")).toBe(12n);
    expect(parsePlistIntegerLiteral("")).toBeUndefined();
  });
});