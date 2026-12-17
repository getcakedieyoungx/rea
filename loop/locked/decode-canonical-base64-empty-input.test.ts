import { describe, it, expect } from 'vitest';

import { decodeCanonicalBase64 } from '../../../src/domain/webScreenshot.js';

describe('decodeCanonicalBase64', () => {
  it('decodes the empty canonical base64 encoding of zero bytes', () => {
    const decoded = decodeCanonicalBase64('');
    expect(decoded).toBeDefined();
    expect(decoded?.byteLength).toBe(0);
  });

  it('still rejects noncanonical padding bits and incomplete groups', () => {
    expect(decodeCanonicalBase64('AB==')).toBeUndefined();
    expect(decodeCanonicalBase64('A')).toBeUndefined();
  });
});