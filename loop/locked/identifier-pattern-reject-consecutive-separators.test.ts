import { describe, it, expect } from 'vitest';

import { IDENTIFIER_PATTERN } from '../../../src/domain/stringPatterns.js';

describe('IDENTIFIER_PATTERN separator placement', () => {
  it('rejects identifiers whose separators are not followed by an alphanumeric', () => {
    // FAILS today: the pattern allows a second separator immediately after a
    // separator, so each of these is wrongly accepted as a portable identifier.
    for (const value of ['App..Model', 'a..b', 'A._B', 'A_.B', 'A.-B']) {
      expect(IDENTIFIER_PATTERN.test(value), value).toBe(false);
    }
  });

  it('keeps accepting single separators between alphanumerics', () => {
    for (const value of ['App_Model', 'App.Model', 'App-Model', 'a1', 'Z']) {
      expect(IDENTIFIER_PATTERN.test(value), value).toBe(true);
    }
    expect(IDENTIFIER_PATTERN.test('1App')).toBe(false);
  });
});