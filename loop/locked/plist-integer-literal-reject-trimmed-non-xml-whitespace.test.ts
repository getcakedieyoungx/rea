import { describe, expect, it } from 'vitest';

import { parsePlistIntegerLiteral } from '../../../src/domain/apple/plistNumbers.js';

describe('plist integer literal reading is not repaired by trimming', () => {
  it('rejects literals whose only integer part is separated by non-XML whitespace', () => {
    // parsePlistIntegerLiteral runs `/^…$/u.exec(text.trim())`, so a vertical
    // tab (U+000B) — not XML whitespace, and not a character the pinned
    // <integer> reader admits — is silently stripped and "12" is returned.
    // The real signature takes the complete element text: any character that
    // is not part of the literal itself must make the literal unreadable.
    expect(parsePlistIntegerLiteral('\u000B12')).toBeUndefined();
    expect(parsePlistIntegerLiteral('12\u000B')).toBeUndefined();
  });

  it('rejects a literal padded with a non-breaking space or a form feed', () => {
    // U+00A0 and U+000C are likewise outside the XML whitespace alphabet, yet
    // trim() removes both, turning "<integer>\u00A042</integer>" into 42n.
    expect(parsePlistIntegerLiteral('\u00A042')).toBeUndefined();
    expect(parsePlistIntegerLiteral('42\u00A0')).toBeUndefined();
    expect(parsePlistIntegerLiteral('\u000C42')).toBeUndefined();
    // The untouched literal still has to work, including in hex and negative form.
    expect(parsePlistIntegerLiteral('42')).toBe(42n);
    expect(parsePlistIntegerLiteral('-0x1F')).toBe(-31n);
  });
});