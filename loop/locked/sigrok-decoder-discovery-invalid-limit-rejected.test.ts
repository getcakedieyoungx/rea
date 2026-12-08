import { describe, it, expect } from 'vitest';
import { parseDecoderDiscovery } from '../../../src/signals/parseDecoderDiscovery.js';

const catalog = [
  'Supported protocol decoders:',
  '  uart Universal Asynchronous Receiver/Transmitter',
  '  spi Serial Peripheral Interface',
].join('\n');

describe('sigrok decoder catalog window limit', () => {
  it('rejects a negative limit instead of returning a silently truncated page', () => {
    // Currently: count = Math.min(-1, 2) = -1, so slice(0, -1) returns one
    // decoder while output_window.has_more stays true (0 + -1 < 2). The page
    // contradicts its own window and no error is raised.
    expect(() =>
      parseDecoderDiscovery(catalog, {
        decoder: null,
        query: '',
        offset: 0,
        limit: -1,
      }),
    ).toThrow(/limit/i);
  });

  it('rejects a fractional limit instead of flooring the page size', () => {
    // Currently: count = Math.min(1.5, 2) = 1.5, slice(0, 1.5) returns a
    // single decoder and has_more is computed from a fractional cursor.
    expect(() =>
      parseDecoderDiscovery(catalog, {
        decoder: null,
        query: '',
        offset: 0,
        limit: 1.5,
      }),
    ).toThrow(/limit/i);
  });
});