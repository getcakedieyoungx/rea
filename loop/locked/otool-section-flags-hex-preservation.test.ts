import { describe, it, expect } from 'vitest';
import { parseOtoolLoadCommands } from '../../../src/native/parsers/otool.js';

const sectionFlags = (sectionFlagsText: string): readonly string[] => {
  const output = [
    'Mach header',
    '      magic cputype cpusubtype  caps    filetype ncmds sizeofcmds      flags',
    ' 0xfeedfacf 16777223          3  0x00           2     4        176 0x00200085',
    'Load command 0',
    '      cmd LC_SEGMENT_64',
    '  cmdsize 72',
    '  segname __TEXT',
    '   vmaddr 0x0000000100000000',
    '   vmsize 0x0000000000004000',
    '  fileoff 0',
    ' filesize 16384',
    '  maxprot 0x00000005',
    ' initprot 0x00000005',
    '   nsects 1',
    '    flags 0x0',
    'Section',
    '  sectname __text',
    '   segname __TEXT',
    '      addr 0x0000000100003f50',
    '      size 0x00000000000000a0',
    '    offset 16208',
    '     align 2^4 (16)',
    '    reloff 0',
    '    nreloc 0',
    `     flags ${sectionFlagsText}`,
    ' reserved1 0',
    ' reserved2 0',
    'Load command 1',
    '      cmd LC_MAIN',
    '  cmdsize 24',
    '  entryoff 16208',
    '  stacksize 0',
    'Load command 2',
    '      cmd LC_UUID',
    '  cmdsize 24',
    '     uuid 3D0F9A6C-6F9C-3A64-9C2E-1F0F0A0B0C0D',
    'Load command 3',
    '      cmd LC_LOAD_DYLIB',
    '  cmdsize 56',
    '      name /usr/lib/libSystem.B.dylib (offset 24)',
    '      time stamp 2 Thu Jan  1 00:00:02 1970',
    ' current version 1311.100.3',
    ' compatibility version 1.0.0',
    '',
  ].join('\n');
  const parsed = parseOtoolLoadCommands(output);
  return parsed.segments[0]?.sections[0]?.flags ?? [];
};

describe('otool section flags preserve hexadecimal spelling', () => {
  it('keeps flags 0x80000400 instead of mangling it into decimal digits', () => {
    expect(sectionFlags('0x80000400')).toEqual(['0x80000400']);
  });

  it('keeps a zero-valued flags field as 0x0', () => {
    expect(sectionFlags('0x0')).toEqual(['0x0']);
  });
});