import { describe, it, expect } from 'vitest';

import { deriveProcessComparisonStatus } from '../../../src/domain/process/processComparison.js';

describe('deriveProcessComparisonStatus: contradiction is not equivalence', () => {
  it('reports a contradiction dimension as contradiction, never unchanged', () => {
    // `comparisonStatusSchema` admits "contradiction" as a process dimension
    // status, but the derivation only special-cases truncated, changed/added/
    // removed and unknown. A single contradiction dimension therefore falls
    // through to "unchanged", claiming two captures are equivalent even though
    // a dimension explicitly reported an integrity/evidence contradiction.
    expect(deriveProcessComparisonStatus(['contradiction'])).toBe(
      'contradiction',
    );
  });

  it('does not let a contradiction be masked by an otherwise unchanged set', () => {
    expect(
      deriveProcessComparisonStatus(['unchanged', 'contradiction']),
    ).not.toBe('unchanged');
    expect(
      deriveProcessComparisonStatus(['unchanged', 'contradiction']),
    ).toBe('contradiction');
  });
});