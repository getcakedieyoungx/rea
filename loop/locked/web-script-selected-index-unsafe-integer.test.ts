import { describe, it, expect } from 'vitest';

import { selectedWebScriptInputSchema } from '../../../src/domain/webScriptArtifacts.js';

const input = (scriptIndex: number) => ({
  manifest_path: '/tmp/export/manifest.json',
  script_index: scriptIndex,
});

describe('selectedWebScriptInputSchema script index range', () => {
  it('rejects an index beyond the safe integer range', () => {
    // 2**53 is an integer per Number.isInteger, but no manifest slot can have
    // that index; the current schema accepts it and the reader later resolves
    // manifest.scripts[2**53] to undefined.
    expect(selectedWebScriptInputSchema.safeParse(input(2 ** 53)).success).toBe(
      false,
    );
    expect(
      selectedWebScriptInputSchema.safeParse(input(Number.MAX_SAFE_INTEGER + 2))
        .success,
    ).toBe(false);
  });

  it('still accepts representable indices and rejects fractional ones', () => {
    expect(
      selectedWebScriptInputSchema.safeParse(input(Number.MAX_SAFE_INTEGER))
        .success,
    ).toBe(true);
    expect(selectedWebScriptInputSchema.safeParse(input(0)).success).toBe(true);
    expect(selectedWebScriptInputSchema.safeParse(input(1.5)).success).toBe(
      false,
    );
    expect(selectedWebScriptInputSchema.safeParse(input(-1)).success).toBe(
      false,
    );
  });
});