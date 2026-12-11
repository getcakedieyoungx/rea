import { describe, expect, it } from "vitest";

import { projectPlistValue } from "../../../src/domain/apple/plistValue.js";

describe("projectPlistValue scalar projection", () => {
  it("projects primitive leaves without revalidating each one through a schema", () => {
    const values = Array.from({ length: 20_000 }, (_unused, index) => index);

    const started = performance.now();
    const projected = projectPlistValue({ first: values, second: values });
    const elapsed = performance.now() - started;

    expect(Array.isArray(projected.value)).toBe(false);
    expect(projected.nonFiniteRealCount).toBe(0);
    expect(projected.unknownRealCount).toBe(0);
    // 40.000 primitive leaves are accepted; a per-leaf schema parse costs ~1.7 s here.
    expect(elapsed).toBeLessThan(400);
  });

  it("still rejects a primitive leaf JSON cannot express", () => {
    expect(() => projectPlistValue([Symbol("not-json")])).toThrow(TypeError);
  });
});