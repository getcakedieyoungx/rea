import { describe, it, expect } from 'vitest';
import {
  offsetDateTimeInstantFromEpochMilliseconds,
  compareOffsetDateTimeInstants,
} from '../../../src/domain/offsetDateTime.js';

describe('fractional millisecond instants keep their sub-millisecond digits', () => {
  it('keeps the fractional-millisecond digits of a sub-second remainder', () => {
    // 1500.5 ms is 1 s + 500.5 ms = 1.5005 s, so the fraction is "5005".
    // Currently fractionalSecondFromMilliseconds places the decimal point in
    // the millisecond spelling and keeps only the digits after it, yielding "5"
    // (i.e. 0.5 s) and silently discarding four orders of magnitude.
    expect(offsetDateTimeInstantFromEpochMilliseconds(1500.5)).toEqual({
      epochSecond: 1,
      fraction: '5005',
    });
  });

  it('does not collapse two distinct instants into the same comparison shape', () => {
    // Guard: whole milliseconds stay exactly as they are today.
    expect(offsetDateTimeInstantFromEpochMilliseconds(1500)).toEqual({
      epochSecond: 1,
      fraction: '5',
    });
    expect(
      compareOffsetDateTimeInstants(
        offsetDateTimeInstantFromEpochMilliseconds(1500),
        offsetDateTimeInstantFromEpochMilliseconds(1500.5),
      ),
    ).not.toBe(0);
  });
});