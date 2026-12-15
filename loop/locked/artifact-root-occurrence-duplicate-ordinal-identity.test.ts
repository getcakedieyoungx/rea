import { describe, it, expect } from 'vitest';

import { occurrenceIdForLocation } from '../../../src/domain/artifactIdentity.js';

const ROOT = 'art_0123456789abcdef';

describe('occurrenceIdForLocation at the archive root', () => {
  it('distinguishes a duplicated root occurrence from the primary one', () => {
    const primary = occurrenceIdForLocation({
      rootArtifactId: ROOT,
      logicalPath: '.',
      entryKind: 'directory',
    });
    const duplicate = occurrenceIdForLocation({
      rootArtifactId: ROOT,
      logicalPath: '.',
      entryKind: 'directory',
      duplicateOrdinal: 1,
    });

    // Fails today: the root branch digests only the root artifact id, so both
    // calls return the same identifier even though duplicate_ordinal differs.
    expect(duplicate).not.toBe(primary);
  });

  it('keeps the root occurrence kind in its identity', () => {
    const directory = occurrenceIdForLocation({
      rootArtifactId: ROOT,
      logicalPath: '.',
      entryKind: 'directory',
    });
    const file = occurrenceIdForLocation({
      rootArtifactId: ROOT,
      logicalPath: '.',
      entryKind: 'file',
    });

    // Fails today: entry_kind is dropped for "." but retained for every other
    // logical path, so the root identity is not a function of its inputs.
    expect(file).not.toBe(directory);
  });
});