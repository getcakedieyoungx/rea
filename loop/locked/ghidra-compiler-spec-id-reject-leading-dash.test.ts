import { describe, it, expect } from 'vitest';

import {
  ghidraCompilerSpecIdSchema,
  ghidraLanguageIdSchema,
} from '../../../src/config/ghidraLanguageOverride.js';

describe('Ghidra override identity rejects option-shaped values', () => {
  it('does not accept a compiler-spec ID that begins with a hyphen', () => {
    // Ghidra headless consumes leading-hyphen arguments as its own options, so
    // a spec ID made only of hyphens is not an identity at all. The current
    // pattern `[A-Za-z0-9_.+-]+` admits it verbatim.
    expect(ghidraCompilerSpecIdSchema.safeParse('-').success).toBe(false);
    expect(ghidraCompilerSpecIdSchema.safeParse('--').success).toBe(false);
  });

  it('does not accept a language ID whose processor field begins with a hyphen', () => {
    // Same argument for the first colon-separated field: a processor named
    // "-" is an option spelling, not a Ghidra processor.
    expect(
      ghidraLanguageIdSchema.safeParse('-:LE:32:default').success,
    ).toBe(false);
  });
});