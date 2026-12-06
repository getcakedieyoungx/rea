import { describe, it, expect } from 'vitest';

import { parseCapinfosOutput } from '../../../src/pcap/PcapOutput.js';

const header = (duration: string): string =>
  [
    'File type:                       Wireshark/tcpdump/... - pcap',
    'File encapsulation:              Ethernet',
    'Number of packets:               3',
    `Capture duration:                ${duration}`,
    '',
  ].join('\n');

describe('capinfos capture duration numeric domain', () => {
  it('does not project an overflowing duration as an infinite number', () => {
    const metadata = parseCapinfosOutput(header(`${'9'.repeat(400)} seconds`));
    expect(metadata.captureDurationSeconds).not.toBe(Infinity);
    if (metadata.captureDurationSeconds !== null)
      expect(Number.isFinite(metadata.captureDurationSeconds)).toBe(true);
  });

  it('still reads ordinary durations and keeps unparseable ones unknown', () => {
    expect(
      parseCapinfosOutput(header('1.5 seconds')).captureDurationSeconds,
    ).toBe(1.5);
    expect(
      parseCapinfosOutput(header('n/a')).captureDurationSeconds,
    ).toBeNull();
  });
});