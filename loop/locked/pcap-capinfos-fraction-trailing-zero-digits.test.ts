import { describe, it, expect } from "vitest";

import { parseCapinfosOutput } from "../../../src/pcap/PcapOutput.js";

const report = (
  earliest: string,
  latest: string,
): ReturnType<typeof parseCapinfosOutput> =>
  parseCapinfosOutput(
    [
      "File type:                       Wireshark/tcpdump/... - pcap",
      "File encapsulation:              Ethernet",
      "Number of packets:               1",
      `Earliest packet time:            ${earliest}`,
      `Latest packet time:              ${latest}`,
    ].join("\n"),
  );

describe("capinfos fractional-second projection", () => {
  it("drops insignificant trailing zero digits from the fraction", () => {
    expect(report("0.50", "0.50").captureStart).toBe(
      "1970-01-01T00:00:00.5Z",
    );
    expect(report("0.50", "0.50").captureEnd).toBe("1970-01-01T00:00:00.5Z");
  });

  it("omits the fraction entirely when every digit is zero", () => {
    const parsed = report("0.000", "-1.00");
    expect(parsed.captureStart).toBe("1970-01-01T00:00:00Z");
    expect(parsed.captureEnd).toBe("1969-12-31T23:59:59Z");
  });
});