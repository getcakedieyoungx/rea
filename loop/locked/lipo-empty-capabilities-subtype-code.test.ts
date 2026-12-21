import { describe, it, expect } from 'vitest';

import { parseLipoOutput } from '../../../src/native/parsers/lipo.js';

describe('parseLipoOutput: an empty capabilities line means zero capability bits', () => {
  it('keeps the known subtype code when lipo prints no capability text', () => {
    // Real lipo output can print the "capabilities" key with an empty value
    // (notably for LIB64 slices, per the parser's own comment). Today the
    // capture regex requires `\s+(.+)$`, so the empty line is dropped,
    // capabilityBits() receives undefined and cpuSubtypeCode() returns null
    // even though the subtype itself is a known constant (X86_64_ALL = 3).
    const output = [
      'Fat header in: /tmp/app',
      'fat_magic 0xcafebabe',
      'nfat_arch 1',
      'architecture x86_64',
      '    cputype CPU_TYPE_X86_64',
      '    cpusubtype CPU_SUBTYPE_X86_64_ALL',
      '    capabilities ',
      '    offset 4096',
      '    size 8192',
      '    align 2^12 (4096)',
    ].join('\n');

    const parsed = parseLipoOutput(output, '/tmp/app');
    expect(parsed.format).toBe('fat');
    expect(parsed.architectures).toHaveLength(1);
    expect(parsed.architectures[0]?.cpu_subtype_base).toBe(3);
    expect(parsed.architectures[0]?.cpu_subtype_code).toBe(3);
  });

  it('still honours explicit capability bits and the LIB64 capability', () => {
    const withBits = [
      'Fat header in: /tmp/app',
      'fat_magic 0xcafebabe',
      'nfat_arch 1',
      'architecture x86_64',
      '    cputype CPU_TYPE_X86_64',
      '    cpusubtype CPU_SUBTYPE_X86_64_ALL',
      '    capabilities CPU_SUBTYPE_LIB64',
      '    offset 4096',
      '    size 8192',
      '    align 2^12 (4096)',
    ].join('\n');

    const parsed = parseLipoOutput(withBits, '/tmp/app');
    expect(parsed.architectures[0]?.cpu_subtype_base).toBe(3);
    expect(parsed.architectures[0]?.cpu_subtype_code).toBe(
      ((0x80 << 24) | 3) >>> 0,
    );

    const zeroBits = withBits.replace(
      'capabilities CPU_SUBTYPE_LIB64',
      'capabilities 0x0',
    );
    expect(parseLipoOutput(zeroBits, '/tmp/app').architectures[0]?.cpu_subtype_code).toBe(3);
  });
});