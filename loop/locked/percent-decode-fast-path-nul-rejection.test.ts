import { describe, it, expect } from 'vitest';

import { percentDecodeUrlPath } from '../../../src/domain/artifactPathSyntax.js';

describe('percentDecodeUrlPath NUL rejection without percent escapes', () => {
  it('rejects a literal NUL path that carries no percent escape at all', () => {
    // No `%XX` sequence, so the function returns the input verbatim today.
    expect(percentDecodeUrlPath('/assets/app\0.js')).toBeNull();
    expect(percentDecodeUrlPath('\0')).toBeNull();
  });

  it('rejects a literal NUL next to a percent sign that is not a valid escape', () => {
    // `%zz` and a dangling `%` do not match `%[0-9a-f]{2}`, so the same fast
    // path is taken and the NUL survives.
    expect(percentDecodeUrlPath('/assets/100%ready\0.js')).toBeNull();
    expect(percentDecodeUrlPath('/assets/%zz\0app.js')).toBeNull();
  });
});