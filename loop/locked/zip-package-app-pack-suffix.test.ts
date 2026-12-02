import { describe, it, expect } from 'vitest';

import {
  ZIP_PACKAGE_FORMATS,
  zipPackageFormatForPath,
} from '../../../src/domain/zipPackageFormat.js';

describe('ZIP package suffix classification', () => {
  it('classifies the App Pack suffix its own format list already names', () => {
    // `app-pack` is a declared ZIP package family, yet no suffix in this
    // classifier ever produces it, so the member is unreachable for callers
    // that classify by path. Today both assertions see `undefined`.
    expect(ZIP_PACKAGE_FORMATS).toContain('app-pack');
    expect(zipPackageFormatForPath('com.example.demo.app-pack')).toBe(
      'app-pack',
    );
    expect(zipPackageFormatForPath('C:/pkgs/COM.EXAMPLE.APP-PACK')).toBe(
      'app-pack',
    );
  });

  it('keeps the existing family suffixes and unknown paths unchanged', () => {
    expect(zipPackageFormatForPath('a.apk')).toBe('apk');
    expect(zipPackageFormatForPath('a.msixbundle')).toBe('msix');
    expect(zipPackageFormatForPath('a.appxbundle')).toBe('appx');
    expect(zipPackageFormatForPath('a.hsp')).toBe('hsp');
    expect(zipPackageFormatForPath('a.tar.gz')).toBeUndefined();
  });
});