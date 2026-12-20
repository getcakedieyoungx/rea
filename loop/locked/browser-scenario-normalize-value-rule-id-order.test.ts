import { describe, it, expect } from 'vitest';

import { normalizeScenarioValue } from '../../../src/domain/browserScenarioNormalization.js';

describe('normalizeScenarioValue executes normalization rules in rule_id order', () => {
  it('applies overlapping literal rules by rule_id, not by the order they were passed in', () => {
    // The rule schema documents: "Stable rule identity; rules execute in rule_id
    // order." A rule with the lower rule_id must run first even when the caller
    // lists it second. Here rule "a-..." rewrites "b" -> "Y" giving "aY", then
    // rule "b-..." finds no "ab" left. Today the input order is used instead and
    // the longer rule runs first, returning "X".
    const unsortedRules = [
      {
        rule_id: 'b-long-literal',
        artifacts: ['dom'],
        match: 'ab',
        replacement: 'X',
      },
      {
        rule_id: 'a-short-literal',
        artifacts: ['dom'],
        match: 'b',
        replacement: 'Y',
      },
    ];
    expect(normalizeScenarioValue('ab', 'dom', unsortedRules)).toBe('aY');
  });

  it('produces the same normalized value regardless of how the caller ordered the rules', () => {
    const sortedRules = [
      {
        rule_id: 'a-short-literal',
        artifacts: ['dom'],
        match: 'b',
        replacement: 'Y',
      },
      {
        rule_id: 'b-long-literal',
        artifacts: ['dom'],
        match: 'ab',
        replacement: 'X',
      },
    ];
    const reversedRules = [...sortedRules].reverse();
    expect(normalizeScenarioValue('ab', 'dom', sortedRules)).toBe(
      normalizeScenarioValue('ab', 'dom', reversedRules),
    );
  });
});