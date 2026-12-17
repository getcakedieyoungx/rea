import { describe, it, expect } from 'vitest';

import { wasmInterfaceSchema } from '../../../src/domain/wasm/wasmInterface.js';

const tableEntry = (
  addressType: 'i32' | 'i64',
  minimum: string,
  maximum: string | null,
) => ({
  state: 'complete' as const,
  entries: [
    {
      direction: 'export' as const,
      module: null,
      name: 'table',
      kind: 'table' as const,
      index: 0,
      signature: {
        kind: 'table' as const,
        element: 'funcref' as const,
        address_type: addressType,
        minimum,
        maximum,
        shared: false,
      },
      wat_form: `(table ${minimum}${maximum === null ? '' : ` ${maximum}`} funcref)`,
      issue: null,
    },
  ],
  issues: [],
});

describe('wasm interface table limits stay within their address type', () => {
  it('rejects an i32 table whose declared minimum or maximum exceeds the u32 range', () => {
    // Failing expectation today: the schema accepts any canonical decimal
    // string, so an i32-addressed table of 2^32 elements is admitted although
    // WebAssembly table limits for i32 address types are u32-bounded.
    expect(
      wasmInterfaceSchema.safeParse(tableEntry('i32', '4294967296', null))
        .success,
    ).toBe(false);
    expect(
      wasmInterfaceSchema.safeParse(tableEntry('i32', '1', '4294967296'))
        .success,
    ).toBe(false);
  });

  it('still accepts the largest i32 table and an in-range i64 table', () => {
    expect(
      wasmInterfaceSchema.safeParse(tableEntry('i32', '4294967295', null))
        .success,
    ).toBe(true);
    expect(
      wasmInterfaceSchema.safeParse(tableEntry('i64', '4294967296', null))
        .success,
    ).toBe(true);
  });
});