import { describe, expect, it } from "vitest";
import { absoluteCallerPath } from "../../../src/filesystem/callerPath.js";

describe("absoluteCallerPath on win32", () => {
  it("keeps the directory requirement of a caller-selected trailing separator", () => {
    expect(
      absoluteCallerPath("data\\", { cwd: "C:\\work", platform: "win32" }),
    ).toBe("C:\\work\\data\\");
  });

  it("still resolves dot segments lexically on win32", () => {
    expect(
      absoluteCallerPath("a\\..\\b", { cwd: "C:\\work", platform: "win32" }),
    ).toBe("C:\\work\\b");
  });
});