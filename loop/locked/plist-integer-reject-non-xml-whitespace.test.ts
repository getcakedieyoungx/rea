import { describe, it, expect } from 'vitest';

import { parsePlistIntegerLiteral } from '../../../src/domain/apple/plistNumbers.js';

describe('plist integer literal: only XML whitespace may surround the digits', () => {
  it('rejects non-XML whitespace characters instead of trimming them', () => {
    // XML content whitespace is exactly #x20, #x9, #xD, #xA. The current
    // implementation calls String.prototype.trim(), which also removes
    // U+00A0, U+2028/2029 and U+FEFF, so `<integer>` text carrying a
    // non-breaking space or a stray BOM is accepted as a valid integer. The
    // rest of this module's number handling (and the locked real/data/integer
    // checks) treat those code points as data, not whitespace.
    expect(parsePlistIntegerLiteral('\u00a012')).toBeUndefined();
    expect(parsePlistIntegerLiteral('12\u00a0')).toBeUndefined();
    expect(parsePlistIntegerLiteral('\u2028-7')).toBeUndefined();
    expect(parsePlistIntegerLiteral('\ufeff0x1F')).toBeUndefined();
    expect(parsePlistIntegerLiteral('\u00a0')).toBeUndefined();
  });

  it('keeps ASCII/XML whitespace trimming and the existing literal grammar', () => {
    expect(parsePlistIntegerLiteral(' 12 ')).toBe(12n);
    expect(parsePlistIntegerLiteral('\t+34\r\n')).toBe(34n);
    expect(parsePlistIntegerLiteral('-8')).toBe(-8n);
    expect(parsePlistIntegerLiteral('0x1F')).toBe(31n);
    expect(parsePlistIntegerLiteral('0x')).toBeUndefined();
    expect(parsePlistIntegerLiteral('1 2')).toBeUndefined();
    expect(parsePlistIntegerLiteral('')).toBeUndefined();
  });
});