import { describe, it, expect } from 'vitest';

import {
  analysisSearchPredicate,
  type AnalysisSearchQuery,
} from '../../../src/domain/analysisSearch.js';

const literalQuery = (pattern: string): AnalysisSearchQuery =>
  ({
    mode: 'literal',
    pattern,
    case_sensitive: false,
  }) as AnalysisSearchQuery;

describe('analysis literal search Unicode case folding', () => {
  it('matches the Greek final sigma case-insensitively', () => {
    // "Σ".toLowerCase() is "σ" while "ς".toLowerCase() stays "ς", so the
    // current toLowerCase()-based literal match reports no match even though
    // the two spellings are case variants of the same letter.
    const matches = analysisSearchPredicate(literalQuery('Σ'));

    expect(matches('ς')).toBe(true);
    expect(matches('σ')).toBe(true);
  });

  it('matches the Latin long s case-insensitively', () => {
    // "ſ".toLowerCase() stays "ſ" even though it is the archaic spelling of
    // the case-insensitive equivalent of "s"/"S".
    const matches = analysisSearchPredicate(literalQuery('s'));

    expect(matches('ſ')).toBe(true);
  });
});