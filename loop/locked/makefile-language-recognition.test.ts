import { describe, it, expect } from 'vitest';

import { detectReferenceSourceLanguage } from '../../../src/domain/referenceSourceClassification.js';

describe('detectReferenceSourceLanguage: Makefile is a known build language', () => {
  it('names a Makefile instead of reporting an unknown language', () => {
    // `makefile` is listed in this module's own MANIFEST_FILENAMES and
    // `Dockerfile` is special-cased just above, yet a Makefile currently
    // falls through to the extension table and yields null.
    expect(detectReferenceSourceLanguage('Makefile')).toBe('Makefile');
    expect(detectReferenceSourceLanguage('build/Makefile')).toBe('Makefile');
    expect(detectReferenceSourceLanguage('MAKEFILE')).toBe('Makefile');
  });

  it('keeps the Dockerfile case and the extension table unchanged', () => {
    expect(detectReferenceSourceLanguage('Dockerfile')).toBe('Dockerfile');
    expect(detectReferenceSourceLanguage('notes.txt')).toBe('Text');
    expect(detectReferenceSourceLanguage('src/index.ts')).toBe('TypeScript');
    expect(detectReferenceSourceLanguage('LICENSE')).toBe(null);
  });
});