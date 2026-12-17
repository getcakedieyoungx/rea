import { describe, it, expect } from 'vitest';
import { digestCanonicalValue } from '../../../src/domain/canonicalDigest.js';

describe('canonical digest of an object property whose toJSON returns undefined', () => {
  it('omits the property like JSON serialization instead of emitting undefined', () => {
    expect(
      digestCanonicalValue({ keep: 1, drop: { toJSON: () => undefined } }),
    ).toBe(digestCanonicalValue({ keep: 1 }));
  });

  it('still uses the value a toJSON method returns', () => {
    expect(digestCanonicalValue({ value: { toJSON: () => 7 } })).toBe(
      digestCanonicalValue({ value: 7 }),
    );
  });
});