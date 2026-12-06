import { describe, it, expect } from 'vitest';
import { analysisTextPage } from '../../../src/domain/analysisView/analysisViewText.js';

const endsWithDanglingHighSurrogate = (text: string): boolean => {
  if (text.length === 0) return false;
  const last = text.charCodeAt(text.length - 1);
  return last >= 0xd800 && last <= 0xdbff;
};

describe('analysisTextPage never returns a half UTF-16 character', () => {
  it('drops a lone high surrogate that falls on the slice boundary', () => {
    // "a\uD800b": the code unit at index 1 is a high surrogate that is not
    // followed by a low surrogate at index 2. With limit 2 the current
    // end-boundary guard only checks "high at end-1 AND low at end", so it
    // returns "a\uD800" - a dangling high surrogate for the caller.
    const result = analysisTextPage('a\uD800b', 0, 2);

    if (result.ok) {
      expect(result.value.item.text).toBe('a');
      expect(endsWithDanglingHighSurrogate(result.value.item.text)).toBe(false);
    } else {
      // Rejecting the page is also acceptable; returning half a character is not.
      expect(result.ok).toBe(false);
    }
  });

  it('still keeps complete astral characters whole at the boundary', () => {
    const result = analysisTextPage('a\u{1F600}b', 0, 2);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // The surrogate pair at indices 1-2 does not fit in 2 code units.
    expect(result.value.item.text).toBe('a');
    expect(result.value.coverage.returned_units).toBe(1);
  });
});