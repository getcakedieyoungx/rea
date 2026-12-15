import { describe, it, expect } from 'vitest';

import { jsonParts } from '../../../src/domain/jsonSerialization.js';

const encode = (value: unknown): string => [...jsonParts(value)].join('');

describe('jsonParts non-finite numbers', () => {
  it('encodes NaN and the infinities as null instead of throwing', () => {
    // Current code: scalarText skips non-finite numbers, so the value reaches
    // openContainer and throws
    // TypeError("JSON output requires ordinary JSON values").
    expect(encode([Number.NaN, Number.POSITIVE_INFINITY])).toBe('[null,null]');
    expect(encode(Number.NEGATIVE_INFINITY)).toBe('null');
    expect(encode({ a: Number.NaN, b: 1 })).toBe('{"a":null,"b":1}');
  });

  it('keeps every finite number byte-identical to JSON.stringify', () => {
    const document = { limits: [0, -0, 2, -3.5, 1e21, Number.MAX_SAFE_INTEGER] };
    expect(encode(document)).toBe(JSON.stringify(document));
  });
});