import { describe, expect, it } from "vitest";
import { nativeFunctionAnnotationsInputSchema } from "../../../src/domain/native/nativeFunctionAnnotations.js";

describe("native function annotations input", () => {
  it("rejects a whitespace-only procedure selector", () => {
    expect(
      nativeFunctionAnnotationsInputSchema.safeParse({
        procedure: "   ",
        name: "main",
      }).success,
    ).toBe(false);
    expect(
      nativeFunctionAnnotationsInputSchema.safeParse({
        procedure: "main",
        name: "main",
      }).success,
    ).toBe(true);
  });
});