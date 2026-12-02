import { describe, it, expect } from 'vitest';

import { jsonParts } from '../../../src/domain/jsonSerialization.js';

const encode = (value: unknown): string => [...jsonParts(value)].join('');

describe('jsonParts array elements JSON cannot carry', () => {
  it('encodes an undefined array element as null, as JSON.stringify does', () => {
    // Current code hands the element to openContainer, which throws
    // "JSON output requires ordinary JSON values" instead of emitting null.
    expect(encode([undefined, null, 1])).toBe('[null,null,1]');
  });

  it('encodes a sparse array hole as null and still omits object members', () => {
    // A hole reads as undefined, so it hits the same throw today.
    const sparse = [1, , 3];
    expect(encode(sparse)).toBe(JSON.stringify(sparse));
    expect(encode(sparse)).toBe('[1,null,3]');
    // Object members with undefined stay omitted, matching native JSON.
    expect(encode({ a: undefined, b: 1 })).toBe('{"b":1}');
  });
});