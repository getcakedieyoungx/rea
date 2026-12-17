import { describe, it, expect } from 'vitest';
import { parseLipoOutput } from '../../../src/native/parsers/lipo.js';

const record = (name: string, cputype: string, cpusubtype: string) =>
  [
    `architecture ${name}`,
    '    cputype ' + cputype,
    '    cpusubtype ' + cpusubtype,
    '    capabilities 0x0',
    '    offset 4096',
    '    size 32',
    '    align 2^12 (4096)',
    '',
  ].join('\n');

describe('lipo documented ARM subtype and CPU type recognition', () => {
  it('projects CPU_SUBTYPE_ARM_V5TEJ and CPU_SUBTYPE_ARM_V8 identically to their numeric subtypes', () => {
    // Apple mach/machine.h documents CPU_SUBTYPE_ARM_V5TEJ = 7 and
    // CPU_SUBTYPE_ARM_V8 = 13. The symbolic table in lipo.ts omits both, so
    // the symbolic rows currently project null base/code while the numeric
    // rows project 7 and 13.
    for (const [symbolic, numeric] of [
      ['CPU_SUBTYPE_ARM_V5TEJ', '7'],
      ['CPU_SUBTYPE_ARM_V8', '13'],
    ] as const) {
      const expectedBase = Number(numeric);
      const numericRow = parseLipoOutput(
        record('arm', 'CPU_TYPE_ARM', numeric),
      ).architectures[0];
      const symbolicRow = parseLipoOutput(
        record('arm', 'CPU_TYPE_ARM', symbolic),
      ).architectures[0];

      expect(numericRow?.cpu_subtype_base).toBe(expectedBase);
      expect(symbolicRow?.cpu_subtype).toBe(symbolic);
      expect(symbolicRow?.cpu_subtype_base).toBe(expectedBase);
      expect(symbolicRow?.cpu_subtype_code).toBe(numericRow?.cpu_subtype_code);
      expect(symbolicRow?.cpu_subtype_code).toBe(expectedBase);
    }
  });

  it('recognizes CPU_TYPE_I860 as the Mach CPU type 15', () => {
    // CPU_TYPE_I860 is 15 in mach/machine.h; lipo prints it symbolically for
    // i860 slices. Today cpuTypeCode returns null for it.
    const numeric = parseLipoOutput(
      record('i860', '15', '0'),
    ).architectures[0];
    const symbolic = parseLipoOutput(
      record('i860', 'CPU_TYPE_I860', '0'),
    ).architectures[0];

    expect(numeric?.cpu_type_code).toBe(15);
    expect(symbolic?.cpu_type).toBe('CPU_TYPE_I860');
    expect(symbolic?.cpu_type_code).toBe(15);
  });
});