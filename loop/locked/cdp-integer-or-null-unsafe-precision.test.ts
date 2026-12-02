import { describe, it, expect } from 'vitest';
import { integerOrNull } from '../../../src/browser/CdpCaptureEventHelpers.js';

describe('CDP integer projection', () => {
  it('rejects finite numbers that cannot round-trip as safe integers', () => {
    // 1e21 is finite and integral, but far beyond Number.MAX_SAFE_INTEGER:
    // Math.trunc keeps it and the helper currently reports it as an integer.
    expect(integerOrNull(1e21)).toBeNull();
    expect(integerOrNull(Number.MAX_SAFE_INTEGER + 2)).toBeNull();
  });

  it('still projects representable counts', () => {
    expect(integerOrNull(0)).toBe(0);
    expect(integerOrNull(42.9)).toBe(42);
    expect(integerOrNull(-7)).toBe(0);
    expect(integerOrNull(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
    expect(integerOrNull('9')).toBeNull();
    expect(integerOrNull(Number.POSITIVE_INFINITY)).toBeNull();
  });
});