import { describe, it, expect } from 'vitest';

import {
  compareOffsetDateTimeInstants,
  offsetDateTimeInstantFromEpochMilliseconds,
} from '../../../src/domain/offsetDateTime.js';

describe('offsetDateTimeInstantFromEpochMilliseconds exactness', () => {
  it('rejects epoch milliseconds beyond the exact integer range instead of returning a fractional epochSecond', () => {
    // Current code returns { epochSecond: 2 ** 53 / 1000, fraction: "" }, i.e.
    // 9007199254740.992 — a sub-second position in a whole-second field.
    expect(() =>
      offsetDateTimeInstantFromEpochMilliseconds(2 ** 53),
    ).toThrow(TypeError);
    expect(() =>
      offsetDateTimeInstantFromEpochMilliseconds(-(2 ** 53)),
    ).toThrow(TypeError);
  });

  it('keeps exact whole-second plus fraction conversion inside the supported range', () => {
    const instant = offsetDateTimeInstantFromEpochMilliseconds(-1500);
    expect(instant).toEqual({ epochSecond: -2, fraction: '5' });
    expect(
      Number.isInteger(offsetDateTimeInstantFromEpochMilliseconds(1_700_000_000_123).epochSecond),
    ).toBe(true);
    expect(
      compareOffsetDateTimeInstants(
        instant,
        offsetDateTimeInstantFromEpochMilliseconds(-1500),
      ),
    ).toBe(0);
  });
});