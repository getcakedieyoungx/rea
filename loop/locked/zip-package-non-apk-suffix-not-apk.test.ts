import { describe, it, expect } from 'vitest';

import { zipPackageFormatForPath } from '../../../src/domain/zipPackageFormat.js';

describe('zipPackageFormatForPath — complete suffix classification', () => {
  it('does not treat a longer dotted extension ending in "apk" as an APK', () => {
    // "MyApp.xapk" has the extension ".xapk", not ".apk"; an XAPK container is
    // not a standalone APK, so classifying it as "apk" misreports the format.
    expect(zipPackageFormatForPath('build/MyApp.xapk')).toBeUndefined();
    expect(zipPackageFormatForPath('build/MyApp.apks')).toBeUndefined();
  });

  it('still classifies the real single-dot families', () => {
    expect(zipPackageFormatForPath('build/MyApp.apk')).toBe('apk');
    expect(zipPackageFormatForPath('build/MyApp.zip')).toBe('zip');
    expect(zipPackageFormatForPath('build/MyApp.aab')).toBeUndefined();
  });
});