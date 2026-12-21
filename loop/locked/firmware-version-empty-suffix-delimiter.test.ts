import { describe, it, expect } from 'vitest';
import { admitFirmwareVersion } from '../../../src/firmware/FirmwareVersion.js';

describe('firmware version suffix delimiter requires identifiers', () => {
  it('rejects a bare prerelease or build delimiter with no identifiers', () => {
    expect(admitFirmwareVersion('binwalk', 'binwalk 3.1.0').status).toBe('verified');
    expect(admitFirmwareVersion('binwalk', 'binwalk 3.1.0').status).not.toBe('compatible');
    for (const banner of [
      'binwalk 3.1.0-',
      'binwalk 3.1.0+',
      'binwalk 3.1.0-.',
      'binwalk 3.1.0+.',
      'binwalk 3.1.0-+build.1',
    ]) {
      expect(admitFirmwareVersion('binwalk', banner).status, banner).toBe('unresolved');
    }
  });

  it('still accepts a real suffix on the supported line', () => {
    expect(admitFirmwareVersion('binwalk', 'binwalk 3.1.0-rc.1').status).toBe('compatible');
    expect(admitFirmwareVersion('binwalk', 'binwalk 3.1.0+build.7').status).toBe('compatible');
  });
});