import { describe, expect, it } from "vitest";

import { embeddedDyldOverrides } from "../../../src/domain/apple/dyldEnvironment.js";

describe("embedded dyld settings", () => {
  it("keeps a colon-spelled DYLD_IMAGE_SUFFIX because a suffix is not a directory list", () => {
    expect(embeddedDyldOverrides(["DYLD_IMAGE_SUFFIX=:"], [])).toEqual([
      {
        variable: "DYLD_IMAGE_SUFFIX",
        value: ":",
        phase: "override",
        scope: "all",
      },
    ]);
  });

  it("still drops an empty DYLD_IMAGE_SUFFIX and an empty versioned library path", () => {
    expect(embeddedDyldOverrides(["DYLD_IMAGE_SUFFIX="], [])).toEqual([]);
    expect(
      embeddedDyldOverrides(["DYLD_VERSIONED_LIBRARY_PATH=:"], []),
    ).toEqual([]);
  });
});