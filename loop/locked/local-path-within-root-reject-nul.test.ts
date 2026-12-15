import { describe, expect, it } from 'vitest';

import { isPathWithinRoot } from '../../../src/domain/localPath.js';

// The module contract treats NUL as an OS-invalid filesystem name (see
// nulFreeStringSchema). A path carrying NUL therefore cannot name anything
// inside a root, yet `relative(root, path)` keeps NUL as an ordinary code
// unit and reports the value as contained.

describe('isPathWithinRoot NUL handling', () => {
  it('rejects a path whose final segment carries a NUL byte', () => {
    // Fails today: relative('/a/b', '/a/b/x\0y') is 'x\0y', so this is true.
    expect(isPathWithinRoot('/a/b', '/a/b/x\0y')).toBe(false);
  });

  it('rejects a NUL-bearing path at the root itself while keeping clean paths contained', () => {
    expect(isPathWithinRoot('/a/b', '/a/b\0')).toBe(false);
    expect(isPathWithinRoot('/a/b', '/a/b')).toBe(true);
    expect(isPathWithinRoot('/a/b', '/a/b/child.txt')).toBe(true);
    expect(isPathWithinRoot('/a/b', '/a/bc')).toBe(false);
  });
});