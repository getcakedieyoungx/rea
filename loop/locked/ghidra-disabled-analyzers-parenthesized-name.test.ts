import { describe, it, expect } from 'vitest';

import {
  ghidraDisabledAnalyzersSchema,
  MAX_GHIDRA_DISABLED_ANALYZER_NAME_LENGTH,
} from '../../../src/config/ghidraDisabledAnalyzers.js';

describe('REA_GHIDRA_DISABLED_ANALYZERS accepts registered Ghidra analyzer names with parentheses', () => {
  it('keeps a registered analyzer name that contains a parenthesized acronym', () => {
    const parsed = ghidraDisabledAnalyzersSchema.safeParse(
      'Objective-C Message Analyzer, Windows x86 Thread Environment Block (TEB) Analyzer',
    );

    // Failing expectation today: ghidraAnalyzerNamePattern only admits
    // [A-Za-z0-9 ._-], so the registered name containing "(TEB)" is rejected
    // and safeParse returns success: false.
    expect(parsed.success).toBe(true);
    expect(parsed.success ? parsed.data : null).toEqual([
      'Objective-C Message Analyzer',
      'Windows x86 Thread Environment Block (TEB) Analyzer',
    ]);
  });

  it('still rejects a leading parenthesis and shell/flag metacharacters', () => {
    const rejected = [
      '(TEB) Analyzer',
      'Analyzer(&calc)',
      'Analyzer;rm -rf /',
      'Analyzer|pipe',
      '-Decompiler Switch Analysis',
    ];
    for (const setting of rejected)
      expect(ghidraDisabledAnalyzersSchema.safeParse(setting).success).toBe(
        false,
      );

    const longestWithParentheses = `${'A'.repeat(MAX_GHIDRA_DISABLED_ANALYZER_NAME_LENGTH - 5)} (AB)`;
    expect(longestWithParentheses).toHaveLength(
      MAX_GHIDRA_DISABLED_ANALYZER_NAME_LENGTH,
    );
    expect(
      ghidraDisabledAnalyzersSchema.safeParse(longestWithParentheses).success,
    ).toBe(true);
  });
});