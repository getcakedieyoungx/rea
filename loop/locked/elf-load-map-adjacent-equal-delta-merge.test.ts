import { describe, it, expect } from 'vitest';

import { createElfLoadMap } from '../../../src/flutter/ElfLoadMap.js';

describe('createElfLoadMap over adjacent PT_LOAD segments', () => {
  it('maps a range that crosses the boundary of two contiguous equal-delta segments', async () => {
    // Two loadable segments laid out back to back, both satisfying
    // offset === vaddr - 0x1000 (delta 0x1000 - 0x0 = 0x100 / 0x1100 - 0x100).
    // Address 0x1080..0x1180 is therefore one continuous file-backed range.
    const toOffset = await createElfLoadMap([
      { vaddr: 0x1000, offset: 0x0, filesz: 0x100 },
      { vaddr: 0x1100, offset: 0x100, filesz: 0x100 },
    ]);

    const mapped = toOffset(0x1080, 0x100);

    // Current code splits the two segments into separate spans and rejects the
    // cross-boundary range with "has no contiguous file-backed PT_LOAD range".
    expect(mapped.ok).toBe(true);
    expect(mapped.ok ? mapped.value : undefined).toBe(0x80);
  });

  it('still maps a range wholly inside one segment', async () => {
    const toOffset = await createElfLoadMap([
      { vaddr: 0x1000, offset: 0x0, filesz: 0x100 },
      { vaddr: 0x1100, offset: 0x100, filesz: 0x100 },
    ]);

    const mapped = toOffset(0x1010, 0x20);

    expect(mapped.ok).toBe(true);
    expect(mapped.ok ? mapped.value : undefined).toBe(0x10);
  });
});