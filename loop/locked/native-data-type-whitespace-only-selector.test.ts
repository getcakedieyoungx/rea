import { describe, expect, it } from "vitest";

import { nativeDataTypeInputSchema } from "../../../src/domain/native/nativeDataType.js";

describe("native data type selector", () => {
  it("rejects a selector that is only whitespace", () => {
    // Currently RED: z.string().min(1) counts spaces and tabs, so both parses
    // succeed and an empty lookup is sent to the analysis database.
    expect(nativeDataTypeInputSchema.safeParse({ type: "   " }).success).toBe(
      false,
    );
    expect(nativeDataTypeInputSchema.safeParse({ address: "\t" }).success).toBe(
      false,
    );
  });

  it("still accepts a real type or address selector", () => {
    expect(
      nativeDataTypeInputSchema.safeParse({ type: "struct Foo" }).success,
    ).toBe(true);
    expect(
      nativeDataTypeInputSchema.safeParse({ address: "0x1000" }).success,
    ).toBe(true);
  });
});