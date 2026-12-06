import { describe, it, expect } from 'vitest';
import { classifyPackageImportSpecifier } from '../../../src/domain/javascript/javascriptPackageImportAliases.js';

describe('classifyPackageImportSpecifier rejects an empty specifier', () => {
  it('treats the empty string as invalid rather than an exact alias key', () => {
    // An empty specifier cannot name a package `imports` key: Node only
    // resolves `#`-prefixed specifiers, and `""` has no prefix at all. Today
    // the guard only rejects "#" and keys ending in "/", so this returns
    // { kind: "exact", key: "" } and the assertion below fails.
    expect(classifyPackageImportSpecifier('')).toEqual({ kind: 'invalid' });
  });

  it('keeps the documented outcomes for real specifiers', () => {
    expect(classifyPackageImportSpecifier('#')).toEqual({ kind: 'invalid' });
    expect(classifyPackageImportSpecifier('#pkg/')).toEqual({
      kind: 'invalid',
    });
    expect(classifyPackageImportSpecifier('#pkg/*')).toEqual({
      kind: 'pattern',
    });
    expect(classifyPackageImportSpecifier('#pkg/sub')).toEqual({
      kind: 'exact',
      key: '#pkg/sub',
    });
    expect(classifyPackageImportSpecifier('#/internal')).toEqual({
      kind: 'exact',
      key: '#/internal',
    });
  });
});