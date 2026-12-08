import { describe, it, expect } from 'vitest';
import {
  isZipPackageFormat,
  zipPackageFormatForPath,
  ZIP_PACKAGE_FORMATS,
} from '../../../src/domain/zipPackageFormat.js';

describe('ZIP package format membership', () => {
  it('recognizes a package format name regardless of letter case, matching path-suffix classification', () => {
    // zipPackageFormatForPath lowercases the whole path, so `.APK` already
    // classifies as `apk`; the membership predicate must accept the same
    // spellings a caller can legitimately hold after upper-casing a suffix.
    for (const format of ZIP_PACKAGE_FORMATS) {
      expect(zipPackageFormatForPath(`/tmp/Sample.${format.toUpperCase()}`)).toBe(
        format,
      );
      expect(isZipPackageFormat(format.toUpperCase())).toBe(true);
      expect(isZipPackageFormat(format)).toBe(true);
    }
    expect(isZipPackageFormat('Msix')).toBe(true);
    expect(isZipPackageFormat('AppX')).toBe(true);
  });

  it('still rejects names that are not ZIP package families', () => {
    for (const value of ['', 'har', 'app', 'tar', 'zip64', 'apk ']) {
      expect(isZipPackageFormat(value)).toBe(false);
    }
  });
});