import { describe, expect, it } from "vitest";

import { parseStringArray } from "../../../src/config/parsers.js";

describe("parseStringArray NUL-byte rejection", () => {
  it("keeps ordinary exclusion patterns intact", () => {
    const parsed = parseStringArray('["node_modules/**","dist"]', "REA_TEST");

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value).toEqual(["node_modules/**", "dist"]);
  });

  it("rejects a pattern carrying a NUL byte instead of admitting an unmatchable selector", () => {
    const parsed = parseStringArray('["vendor\\u0000skip"]', "REA_TEST");

    // Every local filesystem selector in this repo is NUL-free: a NUL pattern
    // can never name a real path, so admitting it silently drops coverage.
    expect(parsed.ok).toBe(false);
  });
});