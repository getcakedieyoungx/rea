import { describe, it, expect } from 'vitest';

import { isSwiftRuntimeLibrary } from '../../../src/domain/nativeConvention.js';

describe('isSwiftRuntimeLibrary path segment separators', () => {
  it('recognizes a Swift runtime library named by a Windows-style segment', () => {
    // Inventoried paths (ASAR unpacked trees inside an Electron .app, native
    // addon directories) separate their segments with a backslash. The lookup
    // splits only on "/", so the whole path is one segment, no segment starts
    // with "libswift" and the Swift runtime library is never recognized.
    expect(
      isSwiftRuntimeLibrary(
        'C:\\app\\resources\\app.asar.unpacked\\swift\\libswiftCore.dylib',
      ),
    ).toBe(true);
    expect(isSwiftRuntimeLibrary('Frameworks\\libswift_Concurrency.dylib')).toBe(
      true,
    );
  });

  it('still recognizes forward-slash segments and rejects non-Swift libraries', () => {
    expect(
      isSwiftRuntimeLibrary('/usr/lib/swift/libswiftCore.dylib'),
    ).toBe(true);
    expect(isSwiftRuntimeLibrary('/usr/lib/libobjc.dylib')).toBe(false);
    expect(isSwiftRuntimeLibrary('/usr/lib/swift/libdispatch.dylib')).toBe(
      false,
    );
  });
});