import { describe, it, expect } from 'vitest';

import { isUrlLikeModuleSpecifier } from '../../../src/domain/webBundleAnalyzerAst.js';

describe('isUrlLikeModuleSpecifier protocol-relative specifiers', () => {
  it('treats a host-relative `//` specifier as a URL reference', () => {
    // A module specifier beginning with `//` is not a bare package name: the
    // URL parser resolves it against the document base just like `/lib.js`.
    // Today the helper returns false for it, so the analyzer groups it with
    // bare package specifiers instead of same-origin URL references.
    expect(isUrlLikeModuleSpecifier('//cdn.example.com/lib.js')).toBe(true);
    expect(isUrlLikeModuleSpecifier('//example.com/app/chunk.js')).toBe(true);
  });

  it('keeps recognizing path, relative and scheme-qualified specifiers', () => {
    expect(isUrlLikeModuleSpecifier('/assets/app.js')).toBe(true);
    expect(isUrlLikeModuleSpecifier('./sibling.js')).toBe(true);
    expect(isUrlLikeModuleSpecifier('../parent.js')).toBe(true);
    expect(isUrlLikeModuleSpecifier('https://cdn.example/lib.js')).toBe(true);
    expect(isUrlLikeModuleSpecifier('data:text/javascript,1')).toBe(true);
    expect(isUrlLikeModuleSpecifier('lodash')).toBe(false);
    expect(isUrlLikeModuleSpecifier('@scope/pkg')).toBe(false);
  });
});