import { describe, it, expect } from "vitest";
import { addressCoordinate } from "../../../src/domain/native/addressCoordinate.js";

describe("addressCoordinate rejects a space name that ends with the separator", () => {
  it("does not accept 'mod::0x10' as space 'mod:' with offset 0x10", () => {
    // Current code yields { space: "mod:", offset: 16n }: the extra ':' is
    // silently kept as part of the address-space name, so the call succeeds
    // against a space that the canonical spelling can never name.
    expect(addressCoordinate("mod::0x10")).toBeNull();
  });

  it("still parses canonical space-qualified and bare offsets", () => {
    expect(addressCoordinate("main:0x1f")).toEqual({
      space: "main",
      offset: 31n,
    });
    expect(addressCoordinate("0x1f")).toEqual({ space: null, offset: 31n });
    expect(addressCoordinate(":0x1f")).toBeNull();
  });
});