import { describe, it, expect } from 'vitest';
import { parseXmlDocument } from '../../../src/domain/xmlDocument.js';

describe('XML line-ending normalization', () => {
  it('normalizes literal CRLF and CR but preserves NEL, LS and PS', () => {
    const parsed = parseXmlDocument(
      '<root attr="a\u0085b\u2028c">a\r\nb\rc\u0085d\u2028e\u2029f</root>',
      { doctype: 'allow', lineEndings: 'normalize' },
    );
    if (!parsed.ok) throw parsed.error;
    const root = parsed.value.documentElement;
    expect(root?.getAttribute('attr')).toBe('a\u0085b\u2028c');
    expect(root?.textContent).toBe('a\nb\nc\u0085d\u2028e\u2029f');
  });

  it('keeps a Unicode separator from being folded into a newline', () => {
    const parsed = parseXmlDocument('<root>one\u2028two</root>', {
      doctype: 'allow',
      lineEndings: 'normalize',
    });
    if (!parsed.ok) throw parsed.error;
    expect(parsed.value.documentElement?.textContent).toBe('one\u2028two');
  });
});
