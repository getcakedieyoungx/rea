import { describe, expect, it } from "vitest";

import {
  compareKunaAddresses,
  normalizeKunaAddress,
} from "../../../src/kuna/KunaAddress.js";

describe("Kuna address comparison is numeric and format-invariant", () => {
  it("orders equal-width addresses by value when the hex casing differs", () => {
    // normalizeKunaAddress accepts "0xFF" and canonicalizes it to "0xff", so
    // the comparator those canonical addresses feed must treat casing as
    // spelling, not value. The current implementation compares raw code units:
    // "F" (0x46) < "a" (0x61), so it reports 0xFF < 0xab although 255 > 171.
    expect(compareKunaAddresses("0xFF", "0xab")).toBe(1);
    expect(compareKunaAddresses("0xab", "0xFF")).toBe(-1);
    expect(compareKunaAddresses("0xFF", "0xFF")).toBe(0);
  });

  it("agrees with the numeric order of the normalized spellings", () => {
    const left = normalizeKunaAddress("0xFF");
    const right = normalizeKunaAddress("0xab");
    expect(left).toBe("0xff");
    expect(right).toBe("0xab");
    // 255 - 171 = 84, so the required sign is positive.
    expect(Math.sign(compareKunaAddresses("0xFF", "0xab"))).toBe(
      Math.sign(Number(BigInt(left!) - BigInt(right!))),
    );
    expect(Math.sign(compareKunaAddresses("0xff", "0x1000"))).toBeLessThan(0);
  });
});