import { describe, expect, it } from "vitest";

import { adbHostFileName } from "../../../src/adb/AdbHostFileName.js";

describe("adbHostFileName Windows console device names", () => {
  it("rejects CONIN$ and CONOUT$ leaves as reserved Windows device names", () => {
    expect(adbHostFileName("/data/local/tmp/CONIN$", "win32")).toEqual({
      ok: false,
      reason: "reserved_name",
    });
    expect(adbHostFileName("/data/local/tmp/conout$.txt", "win32")).toEqual({
      ok: false,
      reason: "reserved_name",
    });
  });
});