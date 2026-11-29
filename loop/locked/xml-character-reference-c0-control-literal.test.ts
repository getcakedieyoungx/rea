import { describe, it, expect } from 'vitest';

import { decodeXmlText } from '../../../src/domain/propertyListKeys.js';

describe('XML character references to C0 control characters', () => {
  it('keeps references that name characters XML 1.0 cannot represent', () => {
    // XML 1.0 Char is #x9 | #xA | #xD | [#x20-#xD7FF] | ...
    // Current code returns String.fromCodePoint(1) etc., injecting raw controls.
    expect(decodeXmlText('a&#x1;b')).toBe('a&#x1;b');
    expect(decodeXmlText('&#11;&#12;')).toBe('&#11;&#12;');
    expect(decodeXmlText('&#x1F;')).toBe('&#x1F;');
  });

  it('still decodes the whitespace controls XML 1.0 does admit', () => {
    expect(decodeXmlText('&#x9;&#10;&#13;')).toBe('\t\n\r');
    expect(decodeXmlText('&amp;&#65;')).toBe('&A');
  });
});