import { describe, it, expect } from 'vitest';

import { urlDeclaresQueryOrFragment } from '../../../src/domain/urlComponents.js';

describe('urlDeclaresQueryOrFragment component boundaries', () => {
  it('does not treat a question mark that appears only inside the fragment as a query', () => {
    // Current code tests `url.href.includes("?")`, which also matches the `?`
    // in `https://example.com/#a?b`. A `?` after `#` belongs to the fragment;
    // the URL spells no query component, so the answer must be false.
    expect(urlDeclaresQueryOrFragment(new URL('https://example.com/#a?b'))).toBe(false);
    expect(urlDeclaresQueryOrFragment(new URL('https://example.com/p#frag?x=1'))).toBe(false);
    expect(urlDeclaresQueryOrFragment(new URL('https://example.com/#f?'))).toBe(false);
  });

  it('still reports a genuinely spelled query or fragment', () => {
    expect(urlDeclaresQueryOrFragment(new URL('https://example.com/?a=1'))).toBe(true);
    expect(urlDeclaresQueryOrFragment(new URL('https://example.com/?'))).toBe(true);
    expect(urlDeclaresQueryOrFragment(new URL('https://example.com/#f'))).toBe(true);
    expect(urlDeclaresQueryOrFragment(new URL('https://example.com/?a=1#f'))).toBe(true);
    expect(urlDeclaresQueryOrFragment(new URL('https://example.com/main.js'))).toBe(false);
  });
});