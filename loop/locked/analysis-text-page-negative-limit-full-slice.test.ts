import { describe, it, expect } from 'vitest';
import { analysisTextPage } from '../../../src/domain/analysisView/analysisViewText.js';

describe('analysis text page rejects a negative limit', () => {
  it('does not turn a negative limit into an almost-complete slice', () => {
    // Current code: start=0, end=Math.min(0 + -1, 6) = -1, end !== start, so the
    // page is accepted and body.slice(0, -1) === 'abcde' is returned with
    // examined === -1. A negative limit must be rejected like a zero limit.
    const result = analysisTextPage('abcdef', 0, -1);

    expect(result.ok).toBe(false);
  });

  it('reports a negative limit with the same rejection shape as a zero limit', () => {
    expect(analysisTextPage('abcdef', 0, 0).ok).toBe(false);
    expect(analysisTextPage('abcdef', 0, -5).ok).toBe(false);
    expect(analysisTextPage('abcdef', 2, -1).ok).toBe(false);
  });
});