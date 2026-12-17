import { describe, it, expect } from 'vitest';

import { wasmInterfaceSchema } from '../../../src/domain/wasm/wasmInterface.js';

const memoryEntry = (
  minimum: string,
  maximum: string | null,
): Record<string, unknown> => ({
  state: 'complete',
  entries: [
    {
      direction: 'export',
      module: null,
      name: 'memory',
      kind: 'memory',
      index: 0,
      signature: {
        kind: 'memory',
        page_size: '65536',
        address_type: 'i32',
        minimum,
        maximum,
        shared: false,
      },
      wat_form: `(memory ${minimum})`,
      issue: null,
    },
  ],
  issues: [],
});

describe('wasm i32 memory limits stay within 65536 pages', () => {
  it('accepts the maximum legal i32 memory size of 65536 pages', () => {
    expect(wasmInterfaceSchema.safeParse(memoryEntry('65536', null)).success).toBe(true);
  });

  it('rejects an i32 memory whose declared limit exceeds 65536 pages', () => {
    // Failing expectation today: the schema accepts 65537 pages for a
    // 32-bit-addressed memory, although wasm validation caps it at 65536.
    expect(wasmInterfaceSchema.safeParse(memoryEntry('65537', null)).success).toBe(false);
    expect(wasmInterfaceSchema.safeParse(memoryEntry('1', '65537')).success).toBe(false);
  });
});