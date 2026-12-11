import { describe, it, expect } from 'vitest';

import {
  createWebTextArtifact,
  webTextArtifactSchema,
} from '../../../src/domain/webContentArtifact.js';

describe('createWebTextArtifact media type admission', () => {
  it('rejects an empty media type instead of returning a self-invalid artifact', () => {
    // The artifact schema requires a non-empty media_type, so a builder that
    // accepts "" hands back a value its own schema refuses. Today it returns
    // an object and this expectation fails.
    expect(() => createWebTextArtifact('hello', '')).toThrow();
    expect(() => createWebTextArtifact('hello', '   ')).toThrow();
  });

  it('still builds a schema-valid artifact for a real media type', () => {
    const artifact = createWebTextArtifact('héllo', 'text/plain');
    expect(artifact.media_type).toBe('text/plain');
    expect(artifact.bytes).toBe(Buffer.byteLength('héllo', 'utf8'));
    expect(webTextArtifactSchema.safeParse(artifact).success).toBe(true);
  });
});