import { describe, expect, it } from "vitest";

import { compositeKey } from "../../../src/domain/unicodeCodePointOrder.js";

describe("composite key value identity", () => {
  it("keeps negative zero distinct from positive zero", () => {
    // JSON.stringify(-0) is "0", so the current implementation returns "[0]"
    // for both calls and two distinguishable JS values collapse to one key.
    expect(compositeKey([-0])).not.toBe(compositeKey([0]));
  });

  it("keeps negative zero distinct inside a longer component tuple", () => {
    expect(compositeKey(["delta", -0])).not.toBe(compositeKey(["delta", 0]));
  });
});