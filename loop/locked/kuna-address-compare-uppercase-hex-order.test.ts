import { describe, expect, it } from "vitest";

import {
  compareKunaAddresses,
  normalizeKunaAddress,
} from "../../../src/kuna/KunaAddress.js";

describe("Kuna canonical address ordering", () => {
  it("accepts uppercase hexadecimal spellings as Kuna addresses", () => {
    expect(normalizeKunaAddress("0xFF")).toBe("0xff");
    expect(normalizeKunaAddress("0X1A")).toBe("0x1a");
  });

  it("orders equal-width addresses by numeric value, not character case", () => {
    // 0xFF = 255 and 0xab = 171: the first address is larger, yet the raw
    // code-unit comparison sees "F" (70) < "a" (97) and reports the reverse.
    expect(compareKunaAddresses("0xFF", "0xab")).toBeGreaterThan(0);
    // Width still wins first: 0x100 = 256 is larger than 0xFF = 255.
    expect(compareKunaAddresses("0x100", "0xFF")).toBeGreaterThan(0);
  });
});