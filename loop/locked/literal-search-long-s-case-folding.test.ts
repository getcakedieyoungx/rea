import { describe, it, expect } from 'vitest';
import { analysisSearchPredicate } from '../../../src/domain/analysisSearch.js';

describe('literal search applies Unicode case folding, not toLowerCase()', () => {
  it('matches the long s (U+017F) when searching case-insensitively for "s"', () => {
    // "ſ".toLowerCase() stays "ſ", so the current implementation returns
    // false here even though U+017F folds to "s".
    const predicate = analysisSearchPredicate({
      mode: 'literal',
      pattern: 's',
      case_sensitive: false,
    } as never);

    expect(predicate('\u017F')).toBe(true);
  });

  it('agrees with regex mode for the same case-insensitive input', () => {
    const literal = analysisSearchPredicate({
      mode: 'literal',
      pattern: 's',
      case_sensitive: false,
    } as never);
    const regex = analysisSearchPredicate({
      mode: 'regex',
      pattern: 's',
      case_sensitive: false,
    } as never);

    expect(literal('\u017F')).toBe(regex('\u017F'));
  });
});