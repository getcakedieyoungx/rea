import { describe, it, expect } from 'vitest';

import {
  ANALYSIS_VIEW_MESSAGE_BYTE_LIMIT,
  boundedViewMessages,
} from '../../../src/domain/analysisView/analysisViewCoverage.js';

// One UTF-16 unit is charged at most (len * 18 + 6) * 3 wire bytes, so this
// string alone provably exceeds the inline per-field byte budget.
const oversizedRequired = `MANDATORY DISCLOSURE ${'x'.repeat(6000)}`;

describe('boundedViewMessages required entries', () => {
  it('retains a required disclosure that alone exceeds the inline byte budget', () => {
    // A required limitation/unknown is a mandatory disclosure: the budget may
    // drop optional values, but it must never drop the required one. Today the
    // retention loop skips it (`bytes > remaining` -> continue), so the result
    // contains only the omission notice and the mandatory text is lost.
    const wireBytes = (oversizedRequired.length * 18 + 6) * 3;
    expect(wireBytes).toBeGreaterThan(ANALYSIS_VIEW_MESSAGE_BYTE_LIMIT);

    const result = boundedViewMessages(
      ['An ordinary optional limitation.'],
      'ev_required_budget',
      'limitations',
      [oversizedRequired],
    );

    expect(result).toContain(oversizedRequired);
  });

  it('keeps the existing behaviour for values that fit the budget', () => {
    expect(
      boundedViewMessages(['beta', 'alpha'], 'ev_small', 'unknowns'),
    ).toEqual(['alpha', 'beta']);
    expect(
      boundedViewMessages(['alpha'], 'ev_small', 'unknowns', ['alpha']),
    ).toEqual(['alpha']);
  });
});