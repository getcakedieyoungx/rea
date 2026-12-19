import { describe, it, expect } from 'vitest';

import { sourceMapJsonText } from '../../../src/domain/sourceMapEnvelope.js';

describe('sourceMapJsonText transport prefix line', () => {
  it('drops the whole CRLF terminator of the )]}\x27 prefix line', () => {
    // ECMA-426 allows an HTTP source map to start with the `)]}\x27` framing
    // line; only that first line is transport framing, and on CRLF the
    // terminator is two characters. The current implementation searches for a
    // single \r or \n and slices from that character, so the JSON text begins
    // with a stray "\n".
    expect(sourceMapJsonText(")]}'\r\n{\"version\":3}")).toBe('{"version":3}');
    // A CR-only and a bare LF terminator must behave the same way.
    expect(sourceMapJsonText(")]}'\n{\"version\":3}")).toBe('{"version":3}');
    expect(sourceMapJsonText(")]}'\r{\"version\":3}")).toBe('{"version":3}');
  });

  it('keeps ordinary JSON text and BOM removal unchanged', () => {
    expect(sourceMapJsonText('{"version":3}')).toBe('{"version":3}');
    expect(sourceMapJsonText('\uFEFF{"version":3}')).toBe('{"version":3}');
    // A prefix with no line terminator carries no JSON after its first line.
    expect(sourceMapJsonText(")]}'")).toBe('');
  });
});