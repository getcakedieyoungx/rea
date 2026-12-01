import { describe, it, expect } from 'vitest';

import { pageViewCoverage } from '../../../src/domain/analysisView/analysisViewCoverage.js';

describe('analysis view page coverage', () => {
  it('does not repeat the current cursor as the next offset of an empty page', () => {
    const coverage = pageViewCoverage(2, 0, 5);

    expect(coverage.examined).toBe(0);
    expect(coverage.exhausted).toBe(false);
    // Fails against src today: next_offset is 2, identical to the request
    // offset, so a caller that follows it re-requests the same empty page and
    // never advances. An empty page has no next page start.
    expect(coverage.next_offset).toBeNull();
  });
});