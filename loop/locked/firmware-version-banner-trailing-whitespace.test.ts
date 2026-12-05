import { describe, it, expect } from 'vitest';

import { admitFirmwareVersion } from '../../../src/firmware/FirmwareVersion.js';

describe('firmware --version banners are classified, not rejected, for line terminators', () => {
  it('classifies a well-formed version token that ends with a newline', () => {
    // Engines print their banner through stdio, so the observed text ends with
    // the producer's line terminator. A token shaped `<major>.<minor>.<patch>`
    // is parsed evidence: an unaudited release is "unsupported", never
    // "unresolved" (which means the banner could not be read at all).
    const newlineBanner = admitFirmwareVersion('binwalk', 'binwalk 9.9.9\n');
    expect(newlineBanner.status).not.toBe('unresolved');
    expect(newlineBanner.status).toBe('unsupported');

    // The same token with a trailing space is the same defect: surrounding
    // whitespace is not part of the version.
    const spaceBanner = admitFirmwareVersion('binwalk', 'binwalk 9.9.9 ');
    expect(spaceBanner.status).not.toBe('unresolved');
    expect(spaceBanner.status).toBe('unsupported');
  });

  it('applies the same rule to the engine that prints the version alone', () => {
    const unblobBanner = admitFirmwareVersion('unblob', '9.9.9\n');
    expect(unblobBanner.status).toBe('unsupported');
  });
});