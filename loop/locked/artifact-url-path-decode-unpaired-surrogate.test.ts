import { describe, it, expect } from 'vitest';

import { percentDecodeUrlPath } from '../../../src/domain/artifactPathSyntax.js';

describe('percentDecodeUrlPath unpaired surrogate handling', () => {
  it('returns null instead of replacing an unpaired surrogate with U+FFFD', () => {
    // The function's contract: "Returns null when the bytes are not UTF-8 or
    // include NUL, because no canonical artifact path can match them."
    // A lone surrogate cannot be encoded as UTF-8; today TextEncoder silently
    // substitutes U+FFFD, so the decoded text names a *different* path than the
    // one the caller asked about (e.g. it can match another inventoried file).
    expect(percentDecodeUrlPath('/app%20file\uD800.js')).toBeNull();
    expect(percentDecodeUrlPath('/app%20file\uDC00.js')).toBeNull();
    expect(percentDecodeUrlPath('/a%20\uD800\uD800.js')).toBeNull();
  });

  it('still decodes ordinary and well-paired escapes', () => {
    expect(percentDecodeUrlPath('/app%20file.js')).toBe('/app file.js');
    expect(percentDecodeUrlPath('/app%20\u{1F600}.js')).toBe('/app \u{1F600}.js');
    expect(percentDecodeUrlPath('/plain/app.js')).toBe('/plain/app.js');
  });
});