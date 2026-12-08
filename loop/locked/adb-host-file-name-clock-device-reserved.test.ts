import { describe, expect, it } from 'vitest';

import { adbHostFileName } from '../../../src/adb/AdbHostFileName.js';

describe('adbHostFileName Windows legacy character devices', () => {
  it('refuses the CLOCK$ character-device name as a host file name', () => {
    // CLOCK$ is a legacy Win32 character device, not an ordinary file name:
    // a device-reported basename must not become a host path that addresses it.
    expect(adbHostFileName('/data/local/tmp/CLOCK$', 'win32')).toEqual({
      ok: false,
      reason: 'reserved_name',
    });
  });

  it('refuses CLOCK$ case-insensitively when an extension follows', () => {
    expect(adbHostFileName('/data/local/tmp/clock$.txt', 'win32')).toEqual({
      ok: false,
      reason: 'reserved_name',
    });
  });
});