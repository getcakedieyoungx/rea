import { describe, it, expect } from 'vitest';

import { parseCapinfosOutput } from '../../../src/pcap/PcapOutput.js';

const capinfos = (duration: string): string =>
  [
    'File type:                       Wireshark/tcpdump/... - pcap',
    'File encapsulation:              Ethernet',
    'Number of packets:               3',
    `Capture duration:                ${duration}`,
  ].join('\n');

describe('capinfos capture duration precision', () => {
  it('does not report a duration that JSON numbers cannot hold exactly', () => {
    let duration: number | null = null;
    try {
      duration = parseCapinfosOutput(
        capinfos('123456789012345678901234567890 seconds'),
      ).captureDurationSeconds;
    } catch {
      duration = null;
    }
    expect(duration).toBeNull();
  });

  it('keeps a duration that is exactly representable', () => {
    const metadata = parseCapinfosOutput(capinfos('12.5 seconds'));
    expect(metadata.captureDurationSeconds).toBe(12.5);
  });
});