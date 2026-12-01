import { describe, it, expect } from 'vitest';

import {
  createWebTextArtifact,
  webTextArtifactSchema,
} from '../../../src/domain/webContentArtifact.js';

describe('web text artifact text encoding', () => {
  it('rejects text that has no UTF-8 representation instead of mangling it', () => {
    // A lone high surrogate cannot be encoded: Buffer.from invents U+FFFD bytes,
    // so `bytes`/`sha256` would describe different text than `text` itself.
    expect(() => createWebTextArtifact('a\uD800b', 'text/plain')).toThrow(
      TypeError,
    );

    const artifact = createWebTextArtifact('\uDC00', 'text/plain');
    expect(artifact).toBeUndefined();
  });

  it('still builds a self-verifying artifact for astral text', () => {
    const artifact = createWebTextArtifact('emoji 😀 ok', 'text/plain');

    expect(artifact.bytes).toBe(Buffer.byteLength('emoji 😀 ok', 'utf8'));
    expect(artifact.charset).toBe('utf-8');
    expect(webTextArtifactSchema.parse(artifact)).toEqual(artifact);
  });
});