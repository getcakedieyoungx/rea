import { describe, it, expect } from 'vitest';

import { watString } from '../../../src/wasm/WabtString.js';

describe('watString escaped apostrophe in a WAT name', () => {
  it('decodes the \'\\\'\' escape to a single-quote byte instead of rejecting the name', () => {
    // Source characters: " a \ ' b "  — the \' escape is legal in the WAT
    // text format's string grammar and must yield one 0x27 byte.
    const form = '"a\\\'b"';

    const decoded = watString(form, 1);

    expect(decoded.bytes.toString('utf8')).toBe("a'b");
    expect([...decoded.bytes]).toEqual([0x61, 0x27, 0x62]);
    expect(decoded.end).toBe(form.length);
  });
});