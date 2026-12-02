import { describe, it, expect } from 'vitest';

import {
  SHA256_PATTERN,
  digestSchema,
  isDigest,
} from '../../../src/domain/digests.js';

const DIGEST = 'a'.repeat(64);

describe('canonical sha256 digests end at the string, not before a final line terminator', () => {
  it('rejects a digest whose final character is a line terminator', () => {
    // `$` without the `m` flag still matches immediately before one final
    // "\n", so every canonical digest shape here admits 65 characters.
    // Fails today: all four assertions currently receive true.
    expect(SHA256_PATTERN.test(`${DIGEST}\n`)).toBe(false);
    expect(isDigest(`${DIGEST}\n`)).toBe(false);
    expect(digestSchema.safeParse(`${DIGEST}\n`).success).toBe(false);
    expect(SHA256_PATTERN.test(`${DIGEST}\r\n`)).toBe(false);
  });

  it('still admits exactly the 64 lowercase hex characters', () => {
    expect(SHA256_PATTERN.test(DIGEST)).toBe(true);
    expect(isDigest(DIGEST)).toBe(true);
    expect(digestSchema.safeParse(DIGEST).success).toBe(true);
    expect(isDigest(DIGEST.toUpperCase())).toBe(false);
    expect(isDigest(`${DIGEST}0`)).toBe(false);
    expect(isDigest('g'.repeat(64))).toBe(false);
  });
});