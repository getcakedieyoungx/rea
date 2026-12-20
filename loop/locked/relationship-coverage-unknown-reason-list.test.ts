import { describe, it, expect } from 'vitest';

import { relationshipCoverageLimitations } from '../../../src/domain/relationshipCoverage.js';

describe('relationshipCoverageLimitations always yields a list of strings', () => {
  it('returns the unknown reason as a single-element limitations array', () => {
    // Today `case "unknown": return coverage.reason;` returns the raw string,
    // so callers get characters/undefined instead of a limitation entry.
    const limitations = relationshipCoverageLimitations({
      status: 'unknown',
      reason: 'Provider could not enumerate callers.',
    });

    expect(Array.isArray(limitations)).toBe(true);
    expect(limitations).toEqual(['Provider could not enumerate callers.']);
  });

  it('keeps complete and partial coverage behaviour intact', () => {
    expect(relationshipCoverageLimitations({ status: 'complete' })).toEqual([]);
    expect(
      relationshipCoverageLimitations({
        status: 'partial',
        limitations: ['Callees were not reported.'],
      }),
    ).toEqual(['Callees were not reported.']);
  });
});