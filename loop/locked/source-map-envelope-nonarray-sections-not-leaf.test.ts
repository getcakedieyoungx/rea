import { describe, it, expect } from 'vitest';
import { flattenSourceMapLeaves } from '../../../src/domain/sourceMapEnvelope.js';

describe('flattenSourceMapLeaves sections shape', () => {
  it('refuses an envelope whose sections member is not an array', () => {
    // A v3 map that declares `sections` must declare it as an array of
    // { offset, map } entries (ECMA-426). Any other spelling is a malformed
    // indexed envelope, not a plain leaf map with `mappings`.
    expect(
      flattenSourceMapLeaves({ version: 3, sections: {}, mappings: 'AAAA' }),
    ).toBeUndefined();
    expect(flattenSourceMapLeaves({ version: 3, sections: 'AAAA' })).toBeUndefined();
    expect(flattenSourceMapLeaves({ version: 3, sections: 1 })).toBeUndefined();
  });

  it('still returns leaves for a valid envelope and for a plain map', () => {
    const plain = { version: 3, mappings: 'AAAA', sources: ['a.ts'] };
    expect(flattenSourceMapLeaves(plain)).toEqual([plain]);
    const nested = {
      version: 3,
      sections: [{ offset: { line: 0, column: 0 }, map: plain }],
    };
    expect(flattenSourceMapLeaves(nested)).toEqual([plain]);
  });
});