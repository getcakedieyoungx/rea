import { describe, expect, it } from 'vitest';

import { parseStringArray } from '../../../src/config/parsers.js';

describe('configured string array parsing', () => {
  it('rejects an entry that is only whitespace', () => {
    // Currently RED: z.string().min(1) counts spaces and tabs, so this parses
    // successfully and a never-matching exclusion pattern reaches the matcher.
    const result = parseStringArray('["   "]', 'REA_REFERENCE_EXCLUDE_PATTERNS');

    expect(result.ok).toBe(false);
  });

  it('still accepts real exclusion patterns', () => {
    const result = parseStringArray(
      '["node_modules/**", "dist"]',
      'REA_REFERENCE_EXCLUDE_PATTERNS',
    );

    expect(result).toEqual({
      ok: true,
      value: ['node_modules/**', 'dist'],
    });
  });
});