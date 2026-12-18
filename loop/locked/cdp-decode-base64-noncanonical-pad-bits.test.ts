import { describe, it, expect } from 'vitest';

import { decodeBase64 } from '../../../src/browser/CdpCaptureEventHelpers.js';

describe('CDP base64 decoding canonical padding', () => {
  it('keeps canonical encodings working', () => {
    expect(decodeBase64('')).toEqual(Buffer.alloc(0));
    expect(decodeBase64('TWFu')).toEqual(Buffer.from('Man', 'utf8'));
    expect(decodeBase64('TWE=')).toEqual(Buffer.from('Ma', 'utf8'));
    expect(decodeBase64('TQ==')).toEqual(Buffer.from('M', 'utf8'));
    // 0x00 encodes to "AA==" and nothing else in canonical base64.
    expect(decodeBase64('AA==')).toEqual(Buffer.from([0]));
  });

  it('rejects encodings with non-zero padding bits instead of collapsing them onto the canonical value', () => {
    // "AB==" decodes to 0x00 only because the trailing pad bits are ignored;
    // RFC 4648 requires those bits to be zero, so this spelling is not the
    // encoding of any byte sequence and must not be accepted silently.
    expect(decodeBase64('AB==')).toBeUndefined();
    expect(decodeBase64('AAB=')).toBeUndefined();
    expect(decodeBase64('TWF=')).toBeUndefined();
  });
});