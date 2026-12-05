import { describe, it, expect } from 'vitest';

import { parseStringArray } from '../../../src/config/parsers.js';

describe('configured string-array decoding', () => {
  it('rejects an entry containing a NUL byte instead of adopting it', () => {
    // The sibling parser in the same module (parseLoaderArgs) decodes items
    // with nulFreeStringSchema, so a NUL-bearing string is already refused
    // there. parseStringArray uses plain z.string().min(1), so a NUL survives
    // decoding and reaches reference-source path/glob handling, where no
    // filesystem call can ever match it. Both decoders must agree.
    const withNul = parseStringArray('["vendor\\u0000generated"]', 'REA_TEST');
    expect(withNul.ok).toBe(false);
  });

  it('still decodes ordinary entries in order', () => {
    const decoded = parseStringArray(
      '["dist/**","build/**"]',
      'REA_TEST',
    );
    expect(decoded).toEqual({ ok: true, value: ['dist/**', 'build/**'] });
  });
});