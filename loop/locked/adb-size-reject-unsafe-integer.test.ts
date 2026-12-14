import { describe, it, expect } from 'vitest';

import { parseWmSizeOutput } from '../../../src/adb/AdbShellOutput.js';

describe('wm size parsing precision', () => {
  it('rejects an unrepresentable physical size instead of fabricating a number', () => {
    const parsed = parseWmSizeOutput(
      'Physical size: 99999999999999999999x1080\n',
    );

    // 99999999999999999999 is not a safe integer: Number() would yield 1e20,
    // inventing a dimension the device never reported.
    expect(parsed.physical).toBeNull();
  });

  it('still accepts representable sizes and rejects only the unsafe override', () => {
    const parsed = parseWmSizeOutput(
      'Physical size: 1080x1920\nOverride size: 99999999999999999999x1920\n',
    );

    expect(parsed.physical).toEqual({ width: 1080, height: 1920 });
    expect(parsed.override).toBeNull();
  });
});