import { describe, it, expect } from 'vitest';

import { analysisTextPage } from '../../../src/domain/analysisView/analysisViewText.js';

describe('analysisTextPage coordinate validation', () => {
  it('rejects a NaN offset instead of returning coverage with a NaN window', () => {
    // Offsets are UTF-16 positions into the body. Math.min(NaN, length) is NaN,
    // so every bound check below compares false and the function reports a
    // slice that was never selected, with examined/next_offset both NaN.
    const result = analysisTextPage('abcdef', Number.NaN, 2);

    expect(result.ok).toBe(false);
  });

  it('rejects a NaN limit instead of returning an empty page for it', () => {
    // A NaN limit makes `Math.min(start + limit, length)` NaN, so body.slice
    // yields '' and the coverage claims status "page" with examined: NaN.
    const result = analysisTextPage('abcdef', 0, Number.NaN);

    expect(result.ok).toBe(false);
  });
});