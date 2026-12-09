import { describe, it, expect } from 'vitest';
import { analysisProviderIdSchema } from '../../../src/contracts/providerSelection.js';

describe('provider identifiers reject consecutive separators', () => {
  it('rejects an identifier with two adjacent hyphens', () => {
    for (const value of ['gh--idra', 'ida--mcp', 'a--', 'x---y']) {
      expect(analysisProviderIdSchema.safeParse(value).success).toBe(false);
    }
  });

  it('still accepts ordinary provider identifiers', () => {
    for (const value of ['ghidra', 'ida-mcp', 'a1', 'hopper-launcher']) {
      expect(analysisProviderIdSchema.safeParse(value).success).toBe(true);
    }
  });
});