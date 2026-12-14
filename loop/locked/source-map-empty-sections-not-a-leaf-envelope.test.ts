import { describe, it, expect } from 'vitest';

import { flattenSourceMapLeaves } from '../../../src/domain/sourceMapEnvelope.js';

describe('source map envelope', () => {
  it('rejects an indexed map that declares no sections', () => {
    // A version-3 indexed map whose `sections` array is empty carries no
    // mappings at all: it is neither a leaf map nor a decodable envelope, so
    // the collector must reject it instead of reporting an empty leaf set.
    expect(
      flattenSourceMapLeaves({ version: 3, file: 'bundle.js', sections: [] }),
    ).toBeUndefined();

    // A non-empty indexed map still flattens to its leaves in section order.
    const leaves = flattenSourceMapLeaves({
      version: 3,
      sections: [
        {
          offset: { line: 0, column: 0 },
          map: { version: 3, mappings: 'AAAA' },
        },
        {
          offset: { line: 1, column: 0 },
          map: { version: 3, mappings: 'BBBB' },
        },
      ],
    });
    expect(leaves?.map((leaf) => leaf.mappings)).toEqual(['AAAA', 'BBBB']);
  });
});