import { describe, it, expect } from 'vitest';
import { parseBytePattern } from '../../../src/domain/native/bytePattern.js';

describe('byte pattern wildcard with an explicit mask', () => {
  it('does not reject a wildcard byte whose supplied mask constrains bits', () => {
    // '??' with mask '0f' selects the low nibble, so the pattern constrains bits.
    // Current code replaces the wildcard mask with 0 and rejects the pattern.
    const parsed = parseBytePattern('??', '0f');
    expect(parsed.ok).toBe(true);
  });

  it('retains the supplied mask byte for a wildcard pair', () => {
    const parsed = parseBytePattern('aa ??', 'ff 0f');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error(parsed.error.message ?? 'pattern rejected');
    expect(parsed.value.masks).toEqual([0xff, 0x0f]);
    expect(parsed.value.bytes).toEqual([0xaa, 0x00]);
  });
});