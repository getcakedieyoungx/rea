import { describe, it, expect } from 'vitest';

import { ghidraLanguageIdSchema } from '../../../src/config/ghidraLanguageOverride.js';

describe('Ghidra language ID field boundaries', () => {
  it('rejects a processor or variant field that begins with a leading dash', () => {
    // The ID is passed as one headless-import argument, so a field starting
    // with "-" reads as an option to Ghidra's own argument parser. The same
    // leading-dash refusal already applies to compiler-spec IDs and analyzer
    // names.
    for (const value of [
      '-x86:LE:32:default',
      'x86:LE:32:-default',
      '--x86:LE:64:v8A',
      'x86:LE:32:-Real Mode',
    ])
      expect(ghidraLanguageIdSchema.safeParse(value).success, value).toBe(false);
  });

  it('keeps admitting the language IDs Ghidra actually ships', () => {
    for (const value of [
      'x86:LE:32:default',
      'x86:LE:16:Real Mode',
      'x86-64:LE:64:default',
      'ARM:LE:32:v8',
      'AARCH64:LE:64:v8A',
      '6502:LE:16:default',
      'Toy:BE:32:default',
    ])
      expect(ghidraLanguageIdSchema.safeParse(value).success, value).toBe(true);
  });
});