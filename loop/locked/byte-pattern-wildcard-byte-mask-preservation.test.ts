import { describe, it, expect } from "vitest";
import { parseBytePattern } from "../../../src/domain/native/bytePattern.js";

describe("parseBytePattern explicit mask on a wildcard byte", () => {
  it("keeps the caller's mask bits for a ?? byte instead of dropping them", () => {
    const parsed = parseBytePattern("de ?? ad", "ff 0f ff");

    if (!parsed.ok) throw parsed.error;

    expect(parsed.value.bytes).toEqual([0xde, 0x00, 0xad]);
    // Current code yields [0xff, 0x00, 0xff]: the 0x0f constraint on the
    // wildcard byte is silently discarded.
    expect(parsed.value.masks).toEqual([0xff, 0x0f, 0xff]);
  });
});