import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import {
  createWebTextArtifact,
  webTextArtifactSchema,
} from '../../../src/domain/webContentArtifact.js';

// Build a byte-faithful artifact so a failure can only come from the media type,
// never from the digest or byte-count self-checks.
const artifact = (text: string, mediaType: string) => ({
  sha256: createHash('sha256').update(text).digest('hex'),
  bytes: Buffer.byteLength(text),
  media_type: mediaType,
  charset: 'utf-8' as const,
  text,
});

describe('web text artifact media type', () => {
  it('rejects a media type carrying NUL or separator whitespace', () => {
    // Fails today: media_type is only `z.string().min(1)`, so both artifacts
    // above validate and are published even though the value cannot be used as
    // a media type (NUL is not admitted anywhere in RFC 9110's type "/" subtype
    // token grammar, and "text/ plain" is not a token).
    expect(
      webTextArtifactSchema.safeParse(artifact('x', 'text/plain\u0000')).success,
    ).toBe(false);
    expect(
      webTextArtifactSchema.safeParse(artifact('x', 'text/ plain')).success,
    ).toBe(false);
  });

  it('keeps accepting ordinary media types', () => {
    expect(
      webTextArtifactSchema.parse(artifact('x', 'text/javascript')).media_type,
    ).toBe('text/javascript');
    expect(createWebTextArtifact('x', 'text/html').media_type).toBe('text/html');
  });
});