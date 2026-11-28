import { describe, it, expect } from 'vitest';

import {
  offsetDateTimeInstantFromEpochMilliseconds,
  parseOffsetDateTimeInstant,
} from '../../../src/domain/offsetDateTime.js';

describe('parseOffsetDateTimeInstant before the epoch', () => {
  it('parses a fractional second before 1970 instead of rejecting the instant', () => {
    // 23:59:59.5Z is -0.5 s: epochSecond -1 and fraction "5".
    expect(parseOffsetDateTimeInstant('1969-12-31T23:59:59.5Z')).toEqual({
      epochSecond: -1,
      fraction: '5',
    });
  });

  it('agrees with the epoch-millisecond projection for a negative fractional instant', () => {
    expect(parseOffsetDateTimeInstant('1969-12-31T19:00:00.5-05:00')).toEqual(
      offsetDateTimeInstantFromEpochMilliseconds(-500),
    );
    expect(parseOffsetDateTimeInstant('1970-01-01T00:00:00.25Z')).toEqual({
      epochSecond: 0,
      fraction: '25',
    });
  });
});
