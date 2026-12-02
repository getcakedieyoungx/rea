import { describe, it, expect } from 'vitest';

import { safeParseJson } from '../../../src/domain/safeJson.js';

describe('safeParseJson non-finite number literals', () => {
  it('reports an out-of-range numeric literal instead of yielding Infinity', () => {
    expect(safeParseJson('{"limit": 1e999}').ok).toBe(false);
    expect(safeParseJson('-1e999').ok).toBe(false);
    expect(safeParseJson('[1, 1e999]').ok).toBe(false);
  });

  it('keeps ordinary finite numbers and non-numeric values unchanged', () => {
    expect(safeParseJson('{"a": 1, "b": [2, -3.5, 0] }')).toEqual({
      ok: true,
      value: { a: 1, b: [2, -3.5, 0] },
    });
    expect(safeParseJson('"text 1e999"')).toEqual({
      ok: true,
      value: 'text 1e999',
    });
    expect(safeParseJson('null')).toEqual({ ok: true, value: null });
    expect(safeParseJson('{').ok).toBe(false);
  });
});