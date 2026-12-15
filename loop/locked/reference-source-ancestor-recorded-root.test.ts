import { describe, it, expect } from 'vitest';

import { createReferenceSourcePathLookup } from '../../../src/domain/referenceSourcePathIdentity.js';

describe('createReferenceSourcePathLookup resolveAncestor root identity', () => {
  it('returns a recorded "/" root instead of undefined', () => {
    // A reference inventory records the traversal root as an entry. When that
    // root is spelled "/", the closest recorded ancestor of a path whose
    // parents were never enumerated is "/" itself, not "no ancestor".
    const lookup = createReferenceSourcePathLookup(['/', '/a']);
    expect(lookup.resolveAncestor('/a/b')).toBe('/a');
    expect(lookup.resolveAncestor('/x/y')).toBe('/');
  });

  it('still resolves a recorded "." root for relative paths', () => {
    // The same behaviour for the relative spelling of a traversal root.
    const lookup = createReferenceSourcePathLookup(['.', 'src']);
    expect(lookup.resolveAncestor('src/domain/x.ts')).toBe('src');
    expect(lookup.resolveAncestor('other/x.ts')).toBe('.');
  });
});