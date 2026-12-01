import { describe, it, expect } from 'vitest';
import { offsetDateTimeInstantFromEpochMilliseconds } from '../../../src/domain/offsetDateTime.js';

describe('offsetDateTimeInstantFromEpochMilliseconds beyond the safe-integer range', () => {
  it('splits an exact-integer epoch into an integer epochSecond plus a fraction', () => {
    // 2 ** 53 is the first integer outside the safe range, so it takes the
    // large-magnitude branch: 2 ** 53 ms = 9007199254740 s + 992 ms.
    const epochMilliseconds = 2 ** 53;
    const instant = offsetDateTimeInstantFromEpochMilliseconds(epochMilliseconds);

    // Fails today: the large branch returns 9007199254740.992 with fraction "".
    expect(Number.isInteger(instant.epochSecond)).toBe(true);
    expect(instant.epochSecond).toBe(9007199254740);
    expect(instant.fraction).toBe('992');
  });
});