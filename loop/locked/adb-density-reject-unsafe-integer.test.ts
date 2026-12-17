import { describe, it, expect } from 'vitest';
import { parseWmDensityOutput } from '../../../src/adb/AdbShellOutput.js';

describe('parseWmDensityOutput safe integer density', () => {
  it('rejects an unsafe physical density without losing a valid override', () => {
    // 9007199254740993 is finite but not representable as a safe integer;
    // Number() would silently round it to 9007199254740992.
    const result = parseWmDensityOutput(
      'Physical density: 9007199254740993\nOverride density: 420\n',
    );
    expect(result.physical).toBeNull();
    expect(result.override).toBe(420);
  });

  it('rejects an unsafe bare or override density and keeps representable values', () => {
    expect(parseWmDensityOutput('9007199254740993\n').physical).toBeNull();
    expect(
      parseWmDensityOutput(
        'Physical density: 440\nOverride density: 9007199254740993\n',
      ).override,
    ).toBeNull();
    expect(parseWmDensityOutput('Physical density: 440\n').physical).toBe(440);
    expect(parseWmDensityOutput('420\n').physical).toBe(420);
  });
});