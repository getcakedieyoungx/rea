import { describe, it, expect } from 'vitest';
import { canonicalJsonParts } from '../../../src/domain/jsonSerialization.js';
import { compareUnicodeCodePoints } from '../../../src/domain/unicodeCodePointOrder.js';

const encode = (value: unknown): string => [...canonicalJsonParts(value)].join('');

describe('canonicalJsonParts orders object keys by Unicode code point', () => {
  it('places U+FF00 before an astral key instead of sorting UTF-16 code units', () => {
    // Code-point order is U+FF00 < U+1F600. UTF-16 code-unit order inverts it
    // because the high surrogate 0xD83D sorts below 0xFF00.
    expect(compareUnicodeCodePoints('\uFF00', '\u{1F600}')).toBeLessThan(0);
    expect(encode({ '\u{1F600}': 1, '\uFF00': 2 })).toBe(
      '{"\uFF00":2,"\u{1F600}":1}',
    );
  });

  it('keeps canonical ordering for nested ASCII objects', () => {
    expect(encode({ b: 1, a: { d: 2, c: 3 } })).toBe(
      '{"a":{"c":3,"d":2},"b":1}',
    );
  });
});