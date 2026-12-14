import { describe, it, expect } from 'vitest';

import { addressCoordinate } from '../../../src/domain/native/addressCoordinate.js';

describe('addressCoordinate: a trailing line feed is not a canonical offset', () => {
  it('rejects an offset whose hex digits are followed by a newline', () => {
    // The pattern `/^0x[0-9a-f]+$/u` lets `$` match before a final line
    // terminator, so "0x10\n" is treated as a valid canonical offset today.
    expect(addressCoordinate('0x10\n')).toBeNull();
    // Same defect behind a named address space: the last ":0x" split keeps
    // the line feed inside the offset text.
    expect(addressCoordinate('main:0x10\n')).toBeNull();
  });

  it('still parses offsets that are exactly a lowercase hex literal', () => {
    expect(addressCoordinate('0x10')?.space).toBeNull();
    expect(addressCoordinate('0x10')?.offset).toBe(BigInt(16));
    expect(addressCoordinate('main:0xff')?.space).toBe('main');
    expect(addressCoordinate('main:0xff')?.offset).toBe(BigInt(255));
    expect(addressCoordinate(':0x10')).toBeNull();
  });
});