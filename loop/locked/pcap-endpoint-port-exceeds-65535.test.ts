import { describe, it, expect } from 'vitest';

import { pcapResultSchemas } from '../../../src/domain/pcap/pcapAnalysis.js';

describe('pcap endpoint port range', () => {
  it('rejects an endpoint port above the 16-bit TCP/UDP limit', () => {
    // TCP/UDP ports are 16-bit (0..65535). The schema currently guards only
    // int().positive(), so 65536 or 70000 is admitted as an endpoint port.
    const endpoints = pcapResultSchemas.inspect_pcap_capture.shape.endpoints;
    expect(
      endpoints.safeParse([
        { address: '10.0.0.1', port: 70000, packet_count: 1 },
      ]).success,
    ).toBe(false);
    expect(
      endpoints.safeParse([
        { address: '10.0.0.1', port: 65536, packet_count: 1 },
      ]).success,
    ).toBe(false);
  });

  it('still accepts the valid port boundary and a null port', () => {
    const endpoints = pcapResultSchemas.inspect_pcap_capture.shape.endpoints;
    expect(
      endpoints.safeParse([
        { address: '10.0.0.1', port: 65535, packet_count: 1 },
      ]).success,
    ).toBe(true);
    expect(
      endpoints.safeParse([
        { address: '10.0.0.1', port: null, packet_count: 1 },
      ]).success,
    ).toBe(true);
    expect(
      endpoints.safeParse([
        { address: '10.0.0.1', port: 0, packet_count: 1 },
      ]).success,
    ).toBe(false);
  });
});