import { describe, it, expect } from 'vitest';

import { parseRawBinaryEntryPoint } from '../../../src/domain/rawBinary.js';

describe('raw-binary entry point accepts zero-padded hexadecimal addresses', () => {
  it('parses an in-range address whose leading zeros push it past 16 digits', () => {
    // Failing expectation today: the entry-point pattern counts every hex digit,
    // so `0x00000000000000000600` (19 digits, value 0x600) is rejected even
    // though the value itself fits the 64-bit address width. Leading zeros add
    // no value and must not change admission.
    const parsed = parseRawBinaryEntryPoint('0x00000000000000000600');

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.canonical).toBe('0x600');
    expect(parsed.value.value).toBe(0x600n);
    // The caller-visible source spelling is preserved verbatim.
    expect(parsed.value.source).toBe('0x00000000000000000600');
  });

  it('still rejects values that exceed the 16 significant hex digits', () => {
    expect(parseRawBinaryEntryPoint('0x').ok).toBe(false);
    expect(parseRawBinaryEntryPoint('0x10000000000000000').ok).toBe(false);
    expect(parseRawBinaryEntryPoint('0x0x600').ok).toBe(false);
  });
});