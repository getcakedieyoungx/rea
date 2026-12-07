import { describe, it, expect } from 'vitest';

import { STABLE_IDENTIFIER_PATTERN } from '../../../src/domain/stringPatterns.js';

describe('STABLE_IDENTIFIER_PATTERN separator adjacency', () => {
  it('rejects identifiers whose separators are adjacent', () => {
    // The character class `[A-Za-z0-9._:\x2f\x2d]*` after the first letter
    // admits any number of separator characters in a row, so two spellings
    // that differ only by an empty namespace/path segment both validate as
    // "stable" identifiers. Adjacent separators therefore describe the same
    // location twice under different identities.
    for (const value of [
      'artifact..path',
      'artifact//path',
      'artifact::path',
      'artifact--path',
      'artifact._path',
      'a/b//c',
    ])
      expect(STABLE_IDENTIFIER_PATTERN.test(value)).toBe(false);
  });

  it('still accepts a single separator between nonempty segments', () => {
    for (const value of [
      'artifact',
      'artifact:path',
      'artifact:path/to/thing',
      'node-a.b_c',
      'a1/b2:c3.d4',
    ])
      expect(STABLE_IDENTIFIER_PATTERN.test(value)).toBe(true);
  });
});