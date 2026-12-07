import { describe, it, expect } from 'vitest';
import { detectReferenceSourceLanguage } from '../../../src/domain/referenceSourceClassification.js';

describe('reference source language for Meson build scripts', () => {
  it('names Meson instead of reporting no language at all', () => {
    // MANIFEST_FILENAMES in this same module already lists `meson.build` as a
    // build manifest, and `Dockerfile` gets its own extensionless branch, so
    // the language table must not be the reason a Meson build script has no
    // language. Currently the `build` extension is unknown and this returns
    // null, which makes every language-gated caller skip the file entirely.
    expect(detectReferenceSourceLanguage('meson.build')).toBe('Meson');
    expect(detectReferenceSourceLanguage('project/subdir/meson.build')).toBe(
      'Meson',
    );
  });

  it('keeps the Dockerfile branch, plain text and unknown extensions unchanged', () => {
    expect(detectReferenceSourceLanguage('Dockerfile.dev')).toBe('Dockerfile');
    expect(detectReferenceSourceLanguage('notes.txt')).toBe('Text');
    expect(detectReferenceSourceLanguage('src/index.ts')).toBe('TypeScript');
    expect(detectReferenceSourceLanguage('notes.unknownext')).toBe(null);
  });
});