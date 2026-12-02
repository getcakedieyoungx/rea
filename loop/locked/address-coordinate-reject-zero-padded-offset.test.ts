import { describe, it, expect } from 'vitest';

import { addressCoordinate } from '../../../src/domain/native/addressCoordinate.js';

describe('native address coordinate canonical form', () => {
  it('rejects a zero-padded offset instead of silently normalizing it', () => {
    // The module documents canonical native offsets: a u64 coordinate is
    // spelled as minimal-width lowercase hex. `0x0040` names the same number
    // as `0x40`, so accepting it yields a coordinate string that never equals
    // the canonical form the same engine reports elsewhere. Current code
    // returns { space: 'code', offset: 64n } because the pattern is
    // /^0x[0-9a-f]+$/u.
    expect(addressCoordinate('code:0x0040')).toBeNull();
    expect(addressCoordinate('0x00000010')).toBeNull();
  });

  it('still parses canonical minimal-width identifiers and offsets', () => {
    expect(addressCoordinate('code:0x40')).toEqual({ space: 'code', offset: 64n });
    expect(addressCoordinate('0x10')).toEqual({ space: null, offset: 16n });
    expect(addressCoordinate('code:0x0')).toEqual({ space: 'code', offset: 0n });
  });
});