import { describe, it, expect } from 'vitest';
import { detectReferenceSourceLanguage } from '../../../src/domain/referenceSourceClassification.js';

describe('reference source language for CMake build scripts', () => {
  it('names CMake instead of falling back to the .txt tail', () => {
    // MANIFEST_FILENAMES in this same module already lists `cmakelists.txt` as
    // a build manifest, and `Dockerfile` gets its own extensionless branch, so
    // the language table must not classify a CMake build script as plain prose.
    // Currently the `.txt` extension wins and this returns "Text".
    expect(detectReferenceSourceLanguage('CMakeLists.txt')).toBe('CMake');
    expect(detectReferenceSourceLanguage('project/src/CMakeLists.txt')).toBe(
      'CMake',
    );
  });

  it('keeps the Dockerfile branch and plain text detection unchanged', () => {
    expect(detectReferenceSourceLanguage('Dockerfile.dev')).toBe('Dockerfile');
    expect(detectReferenceSourceLanguage('notes.txt')).toBe('Text');
    expect(detectReferenceSourceLanguage('src/index.ts')).toBe('TypeScript');
  });
});