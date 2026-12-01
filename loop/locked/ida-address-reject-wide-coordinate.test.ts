import { describe, it, expect } from 'vitest';

import { idaAddressSchema } from '../../../src/ida/IdaProtocolValues.js';

describe('IDA address normalization width', () => {
  it('rejects a coordinate wider than the 64-bit address space', () => {
    // A 64-bit IDA coordinate carries at most 16 hex digits. A longer token
    // names an address the processor cannot reach, so it must not normalize
    // into an apparently valid `0x…` coordinate.
    expect(idaAddressSchema.safeParse('0x1FFFFFFFFFFFFFFFF').success).toBe(false);
    expect(idaAddressSchema.safeParse('FFFFFFFFFFFFFFFFFF').success).toBe(false);
    expect(idaAddressSchema.safeParse('0x00000000000000001').success).toBe(false);
  });

  it('still normalizes admitted 64-bit spellings canonically', () => {
    expect(idaAddressSchema.parse('0x0000000000401000')).toBe('0x401000');
    expect(idaAddressSchema.parse('401000')).toBe('0x401000');
    expect(idaAddressSchema.parse('0X1F')).toBe('0x1f');
    expect(idaAddressSchema.parse('FFFFFFFFFFFFFFFF')).toBe('0xffffffffffffffff');
  });
});