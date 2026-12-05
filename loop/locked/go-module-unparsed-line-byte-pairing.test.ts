import { describe, it, expect } from "vitest";

import { goModuleMetadataSchema } from "../../../src/domain/go/goBinary.js";

const moduleIdentity = { path: "example.com/a", version: "v1.0.0", sum: null };

const metadata = (
  unparsedLines: string[],
  unparsedLineBytesBase64: string[],
) => ({
  path: "example.com/root",
  main: { ...moduleIdentity, replacement: null },
  dependencies: [],
  settings: [],
  unparsed_lines: unparsedLines,
  unparsed_line_bytes_base64: unparsedLineBytesBase64,
  complete: true,
});

describe("go module metadata unparsed line pairing", () => {
  it("rejects a record whose exact byte list does not match its text line list", () => {
    // `unparsed_lines` and `unparsed_line_bytes_base64` describe the same
    // unparsed lines, once as text and once as the exact original bytes. The
    // schema keeps them as independent arrays, so a record that drops one entry
    // (or keeps an extra) is accepted today even though the pairing is lost.
    const parsed = goModuleMetadataSchema.safeParse(
      metadata(["|ignored line"], []),
    );
    expect(parsed.success).toBe(false);

    expect(
      goModuleMetadataSchema.safeParse(
        metadata(["|one", "|two"], ["fG9uZQ=="]),
      ).success,
    ).toBe(false);
  });

  it("still accepts a record whose text and exact byte lists are paired", () => {
    expect(
      goModuleMetadataSchema.safeParse(metadata(["|one"], ["fG9uZQ=="])).success,
    ).toBe(true);
    expect(goModuleMetadataSchema.safeParse(metadata([], [])).success).toBe(true);
  });
});