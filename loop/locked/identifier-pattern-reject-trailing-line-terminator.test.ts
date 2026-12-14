import { describe, expect, it } from "vitest";

import {
  CANONICAL_BASE64_PATTERN,
  IDENTIFIER_PATTERN,
  STABLE_IDENTIFIER_PATTERN,
} from "../../../src/domain/stringPatterns.js";

describe("identifier pattern anchoring", () => {
  it("rejects an otherwise valid value that carries a trailing line terminator", () => {
    // `$` also matches just before a final line terminator, so all three of
    // these are admitted today even though the value is no longer exact.
    expect(IDENTIFIER_PATTERN.test("analyze_function\n")).toBe(false);
    expect(STABLE_IDENTIFIER_PATTERN.test("evidence:step/1\n")).toBe(false);
    expect(CANONICAL_BASE64_PATTERN.test("AAAA\n")).toBe(false);
    expect(IDENTIFIER_PATTERN.test("analyze_function\r\n")).toBe(false);
  });

  it("still admits the exact values", () => {
    expect(IDENTIFIER_PATTERN.test("analyze_function")).toBe(true);
    expect(STABLE_IDENTIFIER_PATTERN.test("evidence:step/1")).toBe(true);
    expect(CANONICAL_BASE64_PATTERN.test("AAAA")).toBe(true);
    expect(CANONICAL_BASE64_PATTERN.test("")).toBe(true);
  });
});