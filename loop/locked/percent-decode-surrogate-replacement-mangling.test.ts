import { describe, it, expect } from 'vitest';

import { percentDecodeUrlPath } from '../../../src/domain/artifactPathSyntax.js';

describe('percentDecodeUrlPath', () => {
  it('returns null for text carrying an unpaired surrogate instead of substituting U+FFFD', () => {
    // The %C3%A9 escape forces the decoding path, so the literal text around it
    // is encoded too. A lone high surrogate is not UTF-8 encodable;
    // TextEncoder silently writes U+FFFD for it, which makes the decoded value
    // name a path the source text never spelled.
    expect(percentDecodeUrlPath('caf%C3%A9\uD800')).toBeNull();
  });

  it('still decodes an ordinary percent escape', () => {
    expect(percentDecodeUrlPath('a%20b')).toBe('a b');
  });
});