import { describe, expect, it } from "vitest";

import { parsePlistIntegerLiteral } from "../../../src/domain/apple/plistNumbers.js";

describe("plist integer literal XML whitespace trimming", () => {
  it("rejects non-XML whitespace around an integer literal", () => {
    // String#trim() removes every Unicode space separator, not just the four
    // XML whitespace characters, so text that can never appear inside an XML
    // <integer> element (NBSP, LINE SEPARATOR, IDEOGRAPHIC SPACE) is currently
    // accepted as an exact integer literal.
    expect(parsePlistIntegerLiteral("\u00a012\u00a0")).toBeUndefined();
    expect(parsePlistIntegerLiteral("\u202812\u2028")).toBeUndefined();
    expect(parsePlistIntegerLiteral("\u30000x10\u3000")).toBeUndefined();
  });

  it("still accepts XML whitespace and signed hexadecimal literals", () => {
    expect(parsePlistIntegerLiteral(" \t12\r\n")).toBe(12n);
    expect(parsePlistIntegerLiteral("-0x10")).toBe(-16n);
    expect(parsePlistIntegerLiteral("not-a-number")).toBeUndefined();
  });
});