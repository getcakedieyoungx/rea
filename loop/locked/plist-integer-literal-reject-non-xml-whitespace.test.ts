import { describe, it, expect } from 'vitest';

import { parsePlistIntegerLiteral } from '../../../src/domain/apple/plistNumbers.js';

describe('parsePlistIntegerLiteral XML whitespace boundary', () => {
  it('rejects a no-break space that String.prototype.trim would silently drop', () => {
    // XML 1.0 whitespace is only #x20, #x9, #xD and #xA. A non-breaking space is
    // element content, so the literal must not be reinterpreted as "12".
    expect(parsePlistIntegerLiteral('\u00a012')).toBeUndefined();
    expect(parsePlistIntegerLiteral('12\u00a0')).toBeUndefined();
    expect(parsePlistIntegerLiteral('\u00a0-0x1f\u00a0')).toBeUndefined();
  });

  it('rejects a byte-order mark and an ideographic space around a literal', () => {
    expect(parsePlistIntegerLiteral('\ufeff0x10')).toBeUndefined();
    expect(parsePlistIntegerLiteral('42\u3000')).toBeUndefined();
  });

  it('still accepts the four XML whitespace characters around a literal', () => {
    expect(parsePlistIntegerLiteral(' 12\t')).toBe(12n);
    expect(parsePlistIntegerLiteral('\r\n-0x1f  ')).toBe(-31n);
  });
});