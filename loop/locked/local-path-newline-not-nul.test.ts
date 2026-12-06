import { describe, it, expect } from 'vitest';

import {
  nulFreeStringSchema,
  localPathStringSchema,
} from '../../../src/domain/localPath.js';

// The schema documents exactly one rejection reason: a NUL byte, because no
// local filesystem name may carry one. POSIX filenames may legitimately
// contain newline and carriage-return characters, so the check must be a NUL
// scan, not a line-oriented `^...$` regex match.

describe('local path NUL check admits multi-line names', () => {
  it('accepts a path whose file name contains a line feed', () => {
    // Fails today: /^[^\x00]*$/u cannot match "a\nb" because ^ and $ anchor to
    // the whole input, so the schema reports a NUL violation that is not there.
    const parsed = nulFreeStringSchema.safeParse('/tmp/out/a\nb.txt');
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data).toBe('/tmp/out/a\nb.txt');

    const windows = localPathStringSchema.safeParse('C:\\out\\a\rb.txt');
    expect(windows.success).toBe(true);
  });

  it('keeps rejecting an embedded NUL and keeps admitting a plain path', () => {
    expect(nulFreeStringSchema.safeParse('/tmp/a\u0000b').success).toBe(false);
    expect(localPathStringSchema.safeParse('/tmp/plain.txt').success).toBe(
      true,
    );
    // The relative/empty policy of this schema is unchanged by the fix.
    expect(localPathStringSchema.safeParse('').success).toBe(false);
  });
});