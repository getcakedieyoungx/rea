import { describe, expect, it } from "vitest";

import { admitFirmwareVersion } from "../../../src/firmware/FirmwareVersion.js";

describe("firmware version suffix identifiers", () => {
  it("rejects a suffix whose dot-separated identifiers are empty", () => {
    const banners = [
      "binwalk 3.1.0-a..b",
      "binwalk 3.1.0-.b",
      "binwalk 3.1.0-a.",
    ];
    for (const banner of banners) {
      const admission = admitFirmwareVersion("binwalk", banner);
      expect(admission.status, banner).toBe("unresolved");
    }
  });
});