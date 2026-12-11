import { describe, it, expect } from 'vitest';

import { isWithin } from '../../../src/domain/apple/appleBundleAnatomy.js';

describe('Apple bundle containment against the archive root', () => {
  it('rejects relative paths that escape the "." archive root', () => {
    // "." is the inventoried archive root. A logical path that climbs above it
    // is not contained by that root, yet the current implementation returns
    // true purely because `root === "."` short-circuits every path.
    expect(isWithin('../escape', '.')).toBe(false);
    expect(isWithin('..', '.')).toBe(false);
    expect(isWithin('../Payload/A.app', '.')).toBe(false);
  });

  it('still contains ordinary paths and exact matches under an explicit root', () => {
    expect(isWithin('Contents/MacOS/App', '.')).toBe(true);
    expect(isWithin('Payload/A.app', '.')).toBe(true);
    expect(isWithin('A.app', 'A.app')).toBe(true);
    expect(isWithin('A.app/Contents/Info.plist', 'A.app')).toBe(true);
    expect(isWithin('B.app/Contents/Info.plist', 'A.app')).toBe(false);
  });
});