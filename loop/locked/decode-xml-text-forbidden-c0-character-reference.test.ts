import { describe, it, expect } from 'vitest';
import { decodeXmlText } from '../../../src/domain/propertyListKeys.js';

describe('decodeXmlText keeps forbidden character references as written', () => {
  it('does not expand a reference to NUL or another forbidden C0 control', () => {
    // NUL is not an XML character; expanding it injects a code unit that no
    // XML document can carry and that cannot survive UTF-8 re-encoding.
    expect(decodeXmlText('a&#x0;b')).toBe('a&#x0;b');
    expect(decodeXmlText('a&#0;b')).toBe('a&#0;b');
    // 0x01 is likewise outside XML's Char production.
    expect(decodeXmlText('a&#1;b')).toBe('a&#1;b');
    expect(decodeXmlText('a&#x1F;b')).toBe('a&#x1F;b');
  });

  it('still expands references to characters XML admits', () => {
    expect(decodeXmlText('a&#x41;b')).toBe('aAb');
    expect(decodeXmlText('a&#65;b')).toBe('aAb');
    expect(decodeXmlText('a&#x9;b')).toBe('a\tb');
    expect(decodeXmlText('a&#xA;b')).toBe('a\nb');
    expect(decodeXmlText('a&#xD;b')).toBe('a\rb');
    expect(decodeXmlText('a&amp;b')).toBe('a&b');
    // Beyond Unicode and unknown entity names already stay as written.
    expect(decodeXmlText('a&#x110000;b')).toBe('a&#x110000;b');
    expect(decodeXmlText('a&bogus;b')).toBe('a&bogus;b');
  });
});