import { describe, it, expect } from 'vitest';
import {
  normalizeJoinedLogicalPath,
  logicalPathEscapesRoot,
} from '../../../src/domain/artifactIdentity.js';

describe('logical path join of an absent path', () => {
  it('does not return the archive root spelling for an empty join', () => {
    // "." is the archive root by contract (see the module doc). An empty
    // join means no logical path was supplied at all, so reporting the root
    // invents a location that was never observed.
    expect(normalizeJoinedLogicalPath('')).toBe('');
  });

  it('does not report an empty logical path as inside the archive root', () => {
    expect(logicalPathEscapesRoot('')).toBe(true);
  });
});