import { describe, it, expect } from "vitest";

import { admitRawBinary } from "../../../src/domain/rawBinary.js";

describe("raw-binary 6502 address width", () => {
  it("rejects a 6502 entry point outside the 16-bit address space", () => {
    const admitted = admitRawBinary({
      architecture: "6502",
      entryPoint: "0x10000",
      fileBytes: 1,
    });

    // 0x10000 is one past the last 6502 address (0xffff); a one-byte image
    // mapped there cannot exist, so the load must be rejected.
    expect(admitted.ok).toBe(false);
  });

  it("still admits the last valid 6502 address", () => {
    const admitted = admitRawBinary({
      architecture: "6502",
      entryPoint: "0xffff",
      fileBytes: 1,
    });

    expect(admitted.ok).toBe(true);
  });
});