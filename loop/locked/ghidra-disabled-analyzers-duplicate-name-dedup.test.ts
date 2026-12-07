import { describe, it, expect } from 'vitest';

import {
  ghidraDisabledAnalyzersSchema,
  MAX_GHIDRA_DISABLED_ANALYZER_NAMES,
} from '../../../src/config/ghidraDisabledAnalyzers.js';

describe('ghidraDisabledAnalyzersSchema duplicate names', () => {
  it('keeps one entry per distinct analyzer name in first-seen order', () => {
    const parsed = ghidraDisabledAnalyzersSchema.parse(
      'Decompiler Parameter ID,Objective-C Message Analyzer,Decompiler Parameter ID',
    );

    expect(parsed).toEqual([
      'Decompiler Parameter ID',
      'Objective-C Message Analyzer',
    ]);
  });

  it('applies the name-count ceiling to distinct names only', () => {
    const distinct = Array.from(
      { length: MAX_GHIDRA_DISABLED_ANALYZER_NAMES },
      (_, index) => `Analyzer ${String(index)}`,
    );
    // One repeated entry pushes the literal entry count to limit + 1 while the
    // number of distinct analyzers sent to Ghidra stays exactly at the ceiling.
    const parsed = ghidraDisabledAnalyzersSchema.parse(
      [...distinct, distinct[0]!].join(','),
    );

    expect(parsed).toEqual(distinct);
    expect(new Set(parsed ?? []).size).toBe(parsed?.length);
  });
});