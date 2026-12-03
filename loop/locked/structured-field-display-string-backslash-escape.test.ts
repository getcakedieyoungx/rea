import { describe, it, expect } from 'vitest';

import { structuredFieldToken } from '../../../src/browser/StructuredFieldToken.js';

describe('Structured Field display-string backslash escapes', () => {
  it('rejects a display string whose lone backslash is not an escape pair', () => {
    // RFC 9651 section 4.2.10: display-string unescaped excludes 0x5C, and
    // escaped is only "\\" DQUOTE / "\\" "\". So %"a\b" is not a valid Item.
    // Fails today: the unescaped character class spans 0x26-0x7e, which
    // includes the backslash, so the parameter is accepted and the whole
    // item is returned as a token.
    expect(structuredFieldToken('text/html;a=%"a\\b"')).toBeNull();
  });

  it('still accepts percent-encoded backslashes and ordinary parameters', () => {
    expect(structuredFieldToken('text/html;a=%"x%5cy"')).toBe('text/html');
    expect(structuredFieldToken('text/html;charset="utf-8"')).toBe(
      'text/html',
    );
  });
});