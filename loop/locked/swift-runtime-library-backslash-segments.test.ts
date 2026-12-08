import { describe, it, expect } from 'vitest';

import { isSwiftRuntimeLibrary } from '../../../src/domain/nativeConvention.js';

describe('isSwiftRuntimeLibrary path segment separators', () => {
  it('recognizes a Swift runtime library named by a Windows-style path', () => {
    // Inventoried Windows paths (ASAR unpacked trees, Electron native-addon
    // directories) separate their segments with a backslash. The predicate
    // splits only on "/", so the whole path is one segment and no library
    // name matches even though the final segment is `libswiftCore.dylib`.
    expect(
      isSwiftRuntimeLibrary('C:\\app\\resources\\Frameworks\\libswiftCore.dylib'),
    ).toBe(true);
    expect(
      isSwiftRuntimeLibrary('plugins\\x86_64\\libswiftFoundation.dylib'),
    ).toBe(true);
  });

  it('still recognizes forward-slash segments and unknown library names', () => {
    expect(isSwiftRuntimeLibrary('/Applications/App.app/Frameworks/libswiftCore.dylib')).toBe(
      true,
    );
    expect(isSwiftRuntimeLibrary('lib/arm64/libswiftObjC.dylib')).toBe(true);
    expect(isSwiftRuntimeLibrary('/usr/lib/libnotswift.dylib')).toBe(false);
    expect(isSwiftRuntimeLibrary('Frameworks\\libswiftCore.so')).toBe(false);
  });
});