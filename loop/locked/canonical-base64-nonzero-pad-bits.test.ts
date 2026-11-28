import { describe, it, expect } from 'vitest';
import { CANONICAL_BASE64_PATTERN } from '../../../src/domain/stringPatterns.js';

describe('canonical base64 padding bits', () => {
  it('rejects a two-character final group whose pad bits are not zero', () => {
    // A two-character final group carries 12 bits: the first 8 form the byte,
    // and the low four bits of the second character are padding and must be
    // zero. Only A (0), Q (16), g (32) and w (48) satisfy that. The current
    // pattern accepts any second character, so "AB==" is admitted although it
    // encodes the same byte as "AA==" with non-zero pad bits.
    expect(CANONICAL_BASE64_PATTERN.test('AB==')).toBe(false);
    expect(CANONICAL_BASE64_PATTERN.test('AP==')).toBe(false);
    expect(CANONICAL_BASE64_PATTERN.test('A/==')).toBe(false);

    // Canonical spellings of the same one-byte groups stay admitted.
    expect(CANONICAL_BASE64_PATTERN.test('AA==')).toBe(true);
    expect(CANONICAL_BASE64_PATTERN.test('AQ==')).toBe(true);
    expect(CANONICAL_BASE64_PATTERN.test('Ag==')).toBe(true);
    expect(CANONICAL_BASE64_PATTERN.test('Aw==')).toBe(true);
  });

  it('keeps the one-pad branch, full groups and the empty encoding canonical', () => {
    // A three-character final group has two pad bits, so the third character
    // must be one of AEIMQUYcgkosw048; this branch is already constrained.
    expect(CANONICAL_BASE64_PATTERN.test('AAB=')).toBe(false);
    expect(CANONICAL_BASE64_PATTERN.test('AAA=')).toBe(true);
    expect(CANONICAL_BASE64_PATTERN.test('AAAA')).toBe(true);
    expect(CANONICAL_BASE64_PATTERN.test('')).toBe(true);
  });
});