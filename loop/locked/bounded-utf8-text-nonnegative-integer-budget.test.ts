import { describe, it, expect } from 'vitest';

import { boundedUtf8Text } from '../../../src/process/boundedUtf8Text.js';

describe('boundedUtf8Text rejects budgets that cannot describe a byte count', () => {
  it('refuses negative, fractional and non-finite byte budgets instead of truncating to empty', () => {
    // Currently fails: the loop only compares `bytes + codePointBytes >
    // maximumBytes`, so a negative budget returns `{ text: '', truncated: true }`
    // and 0.5 silently keeps nothing from a 1-byte character, with no error.
    expect(() => boundedUtf8Text('a', -1)).toThrow(RangeError);
    expect(() => boundedUtf8Text('a', 0.5)).toThrow(RangeError);
    expect(() => boundedUtf8Text('a', Number.NaN)).toThrow(RangeError);
    expect(() => boundedUtf8Text('a', Number.POSITIVE_INFINITY)).toThrow(
      RangeError,
    );
  });

  it('still keeps valid budgets working, including zero and exact multi-byte fits', () => {
    // A zero budget is a real "truncate everything" request.
    expect(boundedUtf8Text('héllo', 0)).toEqual({ text: '', truncated: true });
    // Exact fit on a multi-byte code point must not be cut.
    expect(boundedUtf8Text('é!', 2)).toEqual({ text: 'é', truncated: true });
    expect(boundedUtf8Text('é!', 3)).toEqual({
      text: 'é!',
      truncated: false,
    });
    // An all-space ASCII string that fits is returned untouched.
    expect(boundedUtf8Text('abcd', 4)).toEqual({
      text: 'abcd',
      truncated: false,
    });
  });
});