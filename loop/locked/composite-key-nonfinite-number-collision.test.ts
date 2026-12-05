import { describe, it, expect } from 'vitest';

import { compositeKey } from '../../../src/domain/unicodeCodePointOrder.js';

describe('compositeKey distinguishes non-finite numbers from null', () => {
  it('does not collide NaN or Infinity with the null component', () => {
    // JSON.stringify turns every non-finite number into null, so the current
    // implementation maps three distinct components onto the same key.
    expect(compositeKey([Number.NaN])).not.toBe(compositeKey([null]));
    expect(compositeKey([Number.POSITIVE_INFINITY])).not.toBe(
      compositeKey([null]),
    );
    expect(compositeKey([Number.NEGATIVE_INFINITY])).not.toBe(
      compositeKey([null]),
    );
    expect(compositeKey([Number.NaN])).not.toBe(
      compositeKey([Number.POSITIVE_INFINITY]),
    );
  });

  it('keeps finite and ordinary components stable and distinct', () => {
    expect(compositeKey(['a', 1, true, null])).toBe(
      compositeKey(['a', 1, true, null]),
    );
    expect(compositeKey(['a', 0])).not.toBe(compositeKey(['a', -0]));
    expect(compositeKey([0])).not.toBe(compositeKey([null]));
  });
});