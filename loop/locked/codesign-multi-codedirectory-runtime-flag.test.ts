import { describe, it, expect } from "vitest";

import { parseCodeSignature } from "../../../src/native/parsers/codesign.js";

describe("codesign CodeDirectory aggregation", () => {
  it("declares hardened_runtime when any architecture slice declares the runtime flag", () => {
    // A universal binary carries one CodeDirectory per slice. The hardened
    // runtime flag lives on the slice that was signed with it, and codesign
    // prints the blocks in image order, so the runtime slice is not
    // necessarily the last one.
    const output = [
      "Identifier=com.example.universal",
      "Format=app bundle with Mach-O universal (arm64 x86_64)",
      "CodeDirectory v=20500 size=111 flags=0x10002(runtime) hashes=1+2 location=embedded",
      "CodeDirectory v=20400 size=222 flags=0x0(none) hashes=3+2 location=embedded",
      "Authority=Developer ID Application: Example (ABCDE12345)",
      "Timestamp=Dec 14, 2026 at 10:00:00",
    ].join("\n");

    const parsed = parseCodeSignature(output, false, ["/tmp/Example.app"]);

    // Currently false: only the last CodeDirectory block is consulted.
    expect(parsed.hardened_runtime).toBe(true);
  });

  it("reports no hardened runtime when no architecture slice declares it", () => {
    const output = [
      "Identifier=com.example.universal",
      "Format=app bundle with Mach-O universal (arm64 x86_64)",
      "CodeDirectory v=20400 size=111 flags=0x0(none) hashes=1+2 location=embedded",
      "CodeDirectory v=20400 size=222 flags=0x20002(adhoc) hashes=3+2 location=embedded",
    ].join("\n");

    const parsed = parseCodeSignature(output, false, ["/tmp/Example.app"]);

    expect(parsed.hardened_runtime).toBe(false);
  });
});