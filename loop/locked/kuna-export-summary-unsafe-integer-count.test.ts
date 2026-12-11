import { describe, it, expect } from 'vitest';

import { parseKunaExportSummary } from '../../../src/kuna/KunaProjectFiles.js';

describe('Kuna completed-export summary counts', () => {
  it('rejects a reported count that cannot be represented exactly', () => {
    // 2^53 + 1 is not a safe integer: Number() silently yields 2^53, so the
    // summary reports a count that Kuna never printed. Every other Kuna
    // numeric surface rejects values outside the exact integer range instead
    // of adopting a rounded value.
    expect(
      parseKunaExportSummary('functions: 9007199254740993 ok, 0 failed\n'),
    ).toBeUndefined();
    expect(
      parseKunaExportSummary('functions: 0 ok, 9007199254740993 failed\n'),
    ).toBeUndefined();
  });

  it('still reads an exactly representable summary', () => {
    expect(parseKunaExportSummary('functions: 3 ok, 1 failed\n')).toEqual({
      decompiled: 3,
      failed: 1,
    });
  });
});