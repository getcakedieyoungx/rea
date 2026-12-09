import { describe, it, expect } from 'vitest';

import {
  canonicalExportShapeValue,
  digestExportShapeValue,
} from '../../../src/domain/javascript/javascriptExportShapeComparisonIdentity.js';

describe('export shape comparison identity: presence is part of the compared value', () => {
  it('does not collapse an undefined property into an absent property', () => {
    const encodedAbsent = canonicalExportShapeValue({ a: 1 });
    const encodedUndefined = canonicalExportShapeValue({ a: 1, b: undefined });

    // A change record can carry `b: undefined` after one variant declared the
    // property and the other did not. If the encoder drops that key, the two
    // semantically different inventories produce one comparison identifier and
    // the difference disappears from the diff rather than being reported.
    expect(encodedUndefined).not.toEqual(encodedAbsent);
    expect(digestExportShapeValue({ a: 1, b: undefined })).not.toEqual(
      digestExportShapeValue({ a: 1 }),
    );
  });

  it('still separates plainly different inventories', () => {
    expect(canonicalExportShapeValue({ a: 1 })).not.toEqual(
      canonicalExportShapeValue({ a: 2 }),
    );
    expect(digestExportShapeValue({ exported: ['a'] })).not.toEqual(
      digestExportShapeValue({ exported: ['b'] }),
    );
  });
});