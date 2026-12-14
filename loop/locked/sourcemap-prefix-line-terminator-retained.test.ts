import { describe, expect, it } from 'vitest';

import { sourceMapJsonText } from '../../../src/domain/sourceMapEnvelope.js';

describe('source-map transport framing', () => {
  it('drops the framing line terminator when nothing follows it', () => {
    // The whole response is the ECMA-426 framing line; the parse view is empty.
    expect(sourceMapJsonText(")]}'\n")).toBe('');
    expect(sourceMapJsonText(")]}'\r\n")).toBe('');
  });

  it('returns exactly the JSON text that follows the framing line', () => {
    const body = '{"version":3,"sources":[],"mappings":""}';

    expect(sourceMapJsonText(`)]}'\n${body}`)).toBe(body);
    expect(sourceMapJsonText(`)]}'\r\n${body}`)).toBe(body);
    // BOM before the framing line must not keep the terminator either.
    expect(sourceMapJsonText(`\uFEFF)]}'\r\n${body}`)).toBe(body);
  });
});