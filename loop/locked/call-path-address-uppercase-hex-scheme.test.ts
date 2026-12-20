import { describe, it, expect } from 'vitest';

import { parseCallPathAddress } from '../../../src/domain/callPathSchemas.js';

describe('parseCallPathAddress: address-space escapes and hex normalization', () => {
  it('normalizes percent-escaped address-space letters and hex digits', () => {
    // The schema already upper-cases the `%xx` escapes of the address space
    // prefix and canonicalizes the hex offset to lowercase; this pins that
    // contract so a regression to raw lowercase escapes is caught.
    expect(parseCallPathAddress('ns%7e:0X1A')).toBe('ns%7E:0x1a');
  });

  it('keeps the canonical lowercase offset and optional colon boundary', () => {
    expect(parseCallPathAddress('0x00FF')).toBe('0x0ff');
    expect(parseCallPathAddress('0XDEADBEEF')).toBe('0xdeadbeef');
  });
});