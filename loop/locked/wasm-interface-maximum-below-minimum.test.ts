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

describe('WASM interface limit ordering', () => {
  it('rejects a memory whose maximum is below its minimum', () => {
    const result = wasmInterfaceSchema.safeParse(catalog(memoryEntry('10', '5')));

    expect(result.success).toBe(false);
  });

  it('rejects a table whose maximum is below its minimum while admitting an ordered bound', () => {
    expect(wasmInterfaceSchema.safeParse(catalog(tableEntry('4', '2'))).success).toBe(
      false,
    );
    expect(wasmInterfaceSchema.safeParse(catalog(tableEntry('2', '4'))).success).toBe(
      true,
    );
    expect(wasmInterfaceSchema.safeParse(catalog(memoryEntry('5', '10'))).success).toBe(
      true,
    );
  });
});