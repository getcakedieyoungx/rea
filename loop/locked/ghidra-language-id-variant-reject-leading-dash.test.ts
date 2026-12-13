import { describe, it, expect } from 'vitest';

import { ghidraLanguageIdSchema } from '../../../src/config/ghidraLanguageOverride.js';

describe('ghidraLanguageIdSchema variant field', () => {
  it('rejects a variant that starts with an argument-style dash', () => {
    expect(ghidraLanguageIdSchema.safeParse('x86:LE:32:-default').success).toBe(
      false,
    );
    expect(
      ghidraLanguageIdSchema.safeParse('x86:LE:32:-Real Mode').success,
    ).toBe(false);
  });

  it('keeps ordinary variants, including spaces and interior dashes', () => {
    expect(ghidraLanguageIdSchema.safeParse('x86:LE:32:default').success).toBe(
      true,
    );
    expect(ghidraLanguageIdSchema.safeParse('x86:LE:16:Real Mode').success).toBe(
      true,
    );
    expect(
      ghidraLanguageIdSchema.safeParse('avr8:LE:16:atmega-2560').success,
    ).toBe(true);
  });
});