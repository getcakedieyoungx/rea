import { describe, it, expect } from 'vitest';

import { adbInputSchemas } from '../../../src/domain/adb/adbDeviceAnalysis.js';

describe('adb start_adb_activity component shape', () => {
  it('rejects a component whose activity class is empty', () => {
    const parsed = adbInputSchemas.start_adb_activity.safeParse({
      serial: 'emulator-5554',
      action: 'android.intent.action.VIEW',
      component: 'com.example.app/',
    });

    expect(parsed.success).toBe(false);
  });

  it('still accepts a bare package and a full package/activity component', () => {
    const bare = adbInputSchemas.start_adb_activity.safeParse({
      serial: 'emulator-5554',
      action: 'android.intent.action.VIEW',
      component: 'com.example.app',
    });
    const full = adbInputSchemas.start_adb_activity.safeParse({
      serial: 'emulator-5554',
      action: 'android.intent.action.VIEW',
      component: 'com.example.app/com.example.app.MainActivity',
    });

    expect(bare.success).toBe(true);
    expect(full.success).toBe(true);
  });
});