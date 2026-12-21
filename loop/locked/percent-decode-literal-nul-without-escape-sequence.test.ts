import { describe, it, expect } from 'vitest';

import { percentDecodeUrlPath } from '../../../src/domain/artifactPathSyntax.js';

describe('percentDecodeUrlPath rejects a literal NUL with no decodable escape', () => {
  it('returns null when the input holds NUL but no valid %XX sequence', () => {
    // The fast path `if (!/%[0-9a-f]{2}/iu.test(value)) return value;` skips
    // the NUL rejection that the decoding path performs, so a literal NUL that
    // is not introduced by `%00` comes back unchanged.
    expect(percentDecodeUrlPath('/assets/app\0.js')).toBeNull();
    expect(percentDecodeUrlPath('/assets/100%ready\0.js')).toBeNull();
    expect(percentDecodeUrlPath('/assets/%zz\0app.js')).toBeNull();
  });

  it('still keeps NUL-free literal input and valid escapes intact', () => {
    expect(percentDecodeUrlPath('/assets/app.js')).toBe('/assets/app.js');
    expect(percentDecodeUrlPath('/assets/100%ready.js')).toBe('/assets/100%ready.js');
    expect(percentDecodeUrlPath('/assets/%61pp.js')).toBe('/assets/app.js');
    expect(percentDecodeUrlPath('/assets/%00app.js')).toBeNull();
  });
});