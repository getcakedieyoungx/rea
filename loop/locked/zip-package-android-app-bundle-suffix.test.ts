import { describe, it, expect } from 'vitest';

import {
  ZIP_PACKAGE_FORMATS,
  isZipPackageFormat,
  zipPackageFormatForPath,
} from '../../../src/domain/zipPackageFormat.js';

describe('ZIP package family classification for Android App Bundles', () => {
  it('classifies a .aab root input as the Android App Bundle family', () => {
    // A .aab is a ZIP archive and the module's own comment next to the .apk
    // branch says so ("An Android App Bundle is a ZIP archive, not a
    // standalone APK"), yet no branch handles the suffix, so the function
    // returns undefined for every bundle path.
    expect(zipPackageFormatForPath('demo.aab')).toBe('aab');
    // The suffix match is documented as case-insensitive for the families
    // that are handled, so the bundle spelling must behave the same way.
    expect(zipPackageFormatForPath('DEMO.AAB')).toBe('aab');
  });

  it('admits "aab" as a ZIP package format family', () => {
    // isZipPackageFormat is the shared membership test for every ZIP-backed
    // family; it currently answers false for "aab" because the constant list
    // omits it.
    expect(isZipPackageFormat('aab')).toBe(true);
    expect(ZIP_PACKAGE_FORMATS).toContain('aab');
    // Existing families stay admitted and unrelated suffixes stay refused.
    expect(isZipPackageFormat('apk')).toBe(true);
    expect(isZipPackageFormat('txt')).toBe(false);
  });
});