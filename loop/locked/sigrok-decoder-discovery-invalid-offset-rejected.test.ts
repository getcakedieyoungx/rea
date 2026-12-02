import { describe, it, expect } from 'vitest';
import { parseDecoderDiscovery } from '../../../src/signals/parseDecoderDiscovery.js';

const catalog = [
  'Supported protocol decoders:',
  '  uart Universal Asynchronous Receiver/Transmitter',
  '  spi Serial Peripheral Interface',
].join('\n');

describe('sigrok decoder catalog window offset', () => {
  it('rejects a negative offset instead of returning a tail page', () => {
    // Currently: start = Math.min(-1, 2) = -1, so slice(-1, 0) yields an empty
    // page and has_more is computed from a negative cursor: no error is raised.
    expect(() =>
      parseDecoderDiscovery(catalog, {
        decoder: null,
        query: '',
        offset: -1,
        limit: 1,
      }),
    ).toThrow();
  });

  it('rejects a non-integer offset instead of returning the full page', () => {
    // Currently: start becomes NaN, slice(NaN, NaN) yields [], and the window
    // reports a page for a cursor that names no position in the catalog.
    expect(() =>
      parseDecoderDiscovery(catalog, {
        decoder: null,
        query: '',
        offset: Number.NaN,
        limit: 1,
      }),
    ).toThrow();
  });
});