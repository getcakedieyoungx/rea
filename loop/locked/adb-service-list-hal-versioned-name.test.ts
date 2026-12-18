import { describe, it, expect } from 'vitest';
import { parseServiceListOutput } from '../../../src/adb/AdbShellOutput.js';

describe('ADB service list HAL service names', () => {
  it('parses versioned HAL service names containing @ and :: instead of dropping them', () => {
    const line =
      '100\tandroid.hardware.camera.provider@2.4::ICameraProvider/legacy/0: []';
    const result = parseServiceListOutput(`${line}\n`);

    expect(result.services).toEqual([
      {
        name: 'android.hardware.camera.provider@2.4::ICameraProvider/legacy/0',
        interface: null,
      },
    ]);
    expect(result.unparsedLines).toEqual([]);
  });

  it('still parses ordinary dotted services with interfaces', () => {
    const result = parseServiceListOutput(
      '1\tandroid.os.IPowerManager: [android.os.IPowerManager]\n',
    );

    expect(result.services).toEqual([
      { name: 'android.os.IPowerManager', interface: 'android.os.IPowerManager' },
    ]);
    expect(result.unparsedLines).toEqual([]);
  });
});