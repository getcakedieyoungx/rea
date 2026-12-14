import { describe, expect, it } from "vitest";

import { joinPath } from "../../../src/domain/apple/dyldPaths.js";

describe("dyld path joining", () => {
  it("does not double the separator when the directory already ends with one", () => {
    // FAILS today: joinPath concatenates `${directory}/${rest}` unconditionally,
    // so a root or trailing-slash directory produces a "//" path. "//name" is a
    // distinct POSIX path and not the child at "/name".
    expect(joinPath("/", "lib/libz.dylib")).toBe("/lib/libz.dylib");
    expect(joinPath("/a/b/", "c")).toBe("/a/b/c");
  });

  it("keeps ordinary directory and empty-part behaviour unchanged", () => {
    expect(joinPath("", "lib/libz.dylib")).toBe("lib/libz.dylib");
    expect(joinPath("/usr/bin", "libz.dylib")).toBe("/usr/bin/libz.dylib");
    expect(joinPath("/usr/bin", "")).toBe("/usr/bin");
    expect(joinPath("", "")).toBe("");
  });
});