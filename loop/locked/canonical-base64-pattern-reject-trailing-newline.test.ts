import { describe, it, expect } from 'vitest';
import { z } from 'zod';

import { CANONICAL_BASE64_PATTERN } from '../../../src/domain/stringPatterns.js';

describe('CANONICAL_BASE64_PATTERN trailing line terminator', () => {
  it('rejects canonical base64 text followed by a final newline', () => {
    // `$` without the `m` flag also matches immediately before a trailing "\n",
    // so these non-canonical spellings are admitted today.
    expect(CANONICAL_BASE64_PATTERN.test('AAAA\n')).toBe(false);
    expect(CANONICAL_BASE64_PATTERN.test('AA==\n')).toBe(false);
    expect(CANONICAL_BASE64_PATTERN.test('AAAA')).toBe(true);
    expect(CANONICAL_BASE64_PATTERN.test('AA==')).toBe(true);
  });

  it('keeps a schema built on the pattern from admitting a newline-suffixed value', () => {
    const schema = z.string().regex(CANONICAL_BASE64_PATTERN);
    expect(schema.safeParse('AAAA\n').success).toBe(false);
    expect(schema.safeParse('AAAA').success).toBe(true);
  });
});