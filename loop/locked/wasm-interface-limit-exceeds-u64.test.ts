import { describe, it, expect } from 'vitest';

import { wasmInterfaceSchema } from '../../../src/domain/wasm/wasmInterface.js';

const catalog = (entry: unknown) => ({
  state: 'complete' as const,
  entries: [entry],
  issues: [],
});

const memoryEntry = (minimum: string, maximum: string | null) =>
  ({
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
    wat_form: `(memory ${minimum}${maximum === null ? '' : ` ${maximum}`})`,
    issue: null,
  }) as const;

const tableEntry = (minimum: string, maximum: string | null) =>
  ({
    direction: 'export',
    module: null,
    name: 'table',
    kind: 'table',
    index: 0,
    signature: {
      kind: 'table',
      element: 'funcref',
      address_type: 'i32',
      minimum,
      maximum,
      shared: false,
    },
    wat_form: `(table ${minimum}${maximum === null ? '' : ` ${maximum}`} funcref)`,
    issue: null,
  }) as const;

// 2^64 is one past the largest value an unsigned 64-bit limits field can hold.
const U64_PAST_END = '18446744073709551616';

describe('WASM interface limits must fit the unsigned 64-bit limits field', () => {
  it('rejects a memory or table limit that no u64 limits encoding can carry', () => {
    // Currently succeeds: `limit` only checks the decimal spelling, so an
    // arbitrarily long digit run is admitted as a typed "complete" observation.
    expect(wasmInterfaceSchema.safeParse(catalog(memoryEntry(U64_PAST_END, null))).success).toBe(
      false,
    );
    expect(
      wasmInterfaceSchema.safeParse(catalog(memoryEntry('0', U64_PAST_END))).success,
    ).toBe(false);
    expect(
      wasmInterfaceSchema.safeParse(catalog(tableEntry(U64_PAST_END, null))).success,
    ).toBe(false);
    // A 40-digit value is likewise outside the field width.
    expect(
      wasmInterfaceSchema.safeParse(
        catalog(memoryEntry('9999999999999999999999999999999999999999', null)),
      ).success,
    ).toBe(false);
  });

  it('still admits ordinary in-range limits and still rejects malformed spellings', () => {
    expect(wasmInterfaceSchema.safeParse(catalog(memoryEntry('0', null))).success).toBe(true);
    expect(wasmInterfaceSchema.safeParse(catalog(memoryEntry('10', '20'))).success).toBe(true);
    // 2^32 is far inside u64 and is a plausible memory64 length.
    expect(wasmInterfaceSchema.safeParse(catalog(memoryEntry('4294967296', null))).success).toBe(
      true,
    );
    expect(wasmInterfaceSchema.safeParse(catalog(memoryEntry('01', null))).success).toBe(false);
    expect(wasmInterfaceSchema.safeParse(catalog(memoryEntry('-1', null))).success).toBe(false);
    expect(wasmInterfaceSchema.safeParse(catalog(memoryEntry('1e3', null))).success).toBe(false);
  });
});