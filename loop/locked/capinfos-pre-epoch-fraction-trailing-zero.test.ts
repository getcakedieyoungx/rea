import { describe, it, expect } from 'vitest';

import { parseCapinfosOutput } from '../../../src/pcap/PcapOutput.js';

const report = (
  earliest: string,
  latest: string,
): ReturnType<typeof parseCapinfosOutput> =>
  parseCapinfosOutput(
    [
      'File type:                       Wireshark/tcpdump/... - pcap',
      'File encapsulation:              Ethernet',
      'Number of packets:               1',
      `Earliest packet time:            ${earliest}`,
      `Latest packet time:              ${latest}`,
    ].join('\n'),
  );

describe('capinfos pre-epoch fractional-second projection', () => {
  it('drops insignificant trailing zero digits from a borrowed negative fraction', () => {
    // -0.50 is half a second before the epoch: whole second -1 plus 0.5.
    // The current code pads the borrowed fraction to its source width and
    // returns "1969-12-31T23:59:59.50Z"; positive inputs already return "0.5Z".
    expect(report('-0.50', '-0.50').captureStart).toBe(
      '1969-12-31T23:59:59.5Z',
    );
    expect(report('-0.50', '-1.500').captureEnd).toBe(
      '1969-12-31T23:59:58.5Z',
    );
    expect(report('-0.050', '-0.050').captureStart).toBe(
      '1969-12-31T23:59:59.95Z',
    );
  });

  it('keeps significant negative fractions and whole-second pre-epoch instants exact', () => {
    expect(report('-0.25', '-1.75').captureStart).toBe(
      '1969-12-31T23:59:59.75Z',
    );
    expect(report('-1.00', '-2.000').captureEnd).toBe(
      '1969-12-31T23:59:57Z',
    );
  });
});