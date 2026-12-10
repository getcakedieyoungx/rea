import { describe, expect, it } from "vitest";

import { parseSettingsGetOutput } from "../../../src/adb/AdbShellOutput.js";

/**
 * `adb shell settings get` prints the setting value followed by a line
 * terminator, and Android prints the literal string `null` for an absent key.
 * The parser currently strips only one trailing `\r?\n`, so any additional
 * trailing blank line survives into the reported value and hides the `null`
 * sentinel.
 */
describe("adb shell settings get output", () => {
  it("recognises the device-side null sentinel behind a trailing blank line", () => {
    expect(parseSettingsGetOutput("null\n\n")).toEqual({
      value: null,
      deviceReportedNull: true,
    });
  });

  it("strips every trailing line terminator from a reported value", () => {
    expect(parseSettingsGetOutput("dark\r\n\r\n").value).toBe("dark");
    expect(parseSettingsGetOutput("0\n\n\n").value).toBe("0");
  });
});