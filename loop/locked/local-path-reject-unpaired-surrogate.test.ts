import { describe, it, expect } from 'vitest';

import { localPathStringSchema } from '../../../src/domain/localPath.js';

describe('selected local paths must be representable without replacement', () => {
  it('refuses a path whose unpaired surrogate would be rewritten before the OS sees it', () => {
    const mangled = '/tmp/report\uD800.txt';

    // The bytes the filesystem actually receives replace the lone surrogate
    // with U+FFFD, so this selection silently names a different file.
    expect(new TextDecoder().decode(new TextEncoder().encode(mangled))).not.toBe(
      mangled,
    );

    // Currently localPathStringSchema admits it: only NUL and emptiness are
    // checked, so a caller-selected path is retargeted without any refusal.
    expect(localPathStringSchema.safeParse(mangled).success).toBe(false);
    expect(localPathStringSchema.safeParse('/tmp/report\uDC00.txt').success).toBe(
      false,
    );
  });

  it('still admits ordinary absolute and relative selections', () => {
    for (const value of ['/tmp/a.txt', 'relative/dir', 'ünïcode/çay.txt']) {
      expect(localPathStringSchema.safeParse(value).success).toBe(true);
    }
    expect(localPathStringSchema.safeParse('').success).toBe(false);
    expect(localPathStringSchema.safeParse('/tmp/a\u0000b').success).toBe(false);
  });
});