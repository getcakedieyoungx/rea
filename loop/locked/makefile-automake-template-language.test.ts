import { describe, it, expect } from 'vitest';

import {
  classifyReferenceSourcePath,
  detectReferenceSourceLanguage,
} from '../../../src/domain/referenceSourceClassification.js';

describe('reference source language for Automake inputs and configure templates', () => {
  it('names the Make language for makefile.am and Makefile.in', () => {
    // Fails today: the module gives Make a language only on the extensionless
    // `makefile`/`gnumakefile` branch and in the `.mk` include branch; the
    // extension table has no `am` or `in` entry, so an Automake input and the
    // configure template it produces both report no language and every
    // language-gated caller skips real build-language source.
    expect(detectReferenceSourceLanguage('Makefile.am')).toBe('Makefile');
    expect(detectReferenceSourceLanguage('Makefile.in')).toBe('Makefile');
    expect(detectReferenceSourceLanguage('project/build/Makefile.am')).toBe(
      'Makefile',
    );
    expect(detectReferenceSourceLanguage('gnumakefile.in')).toBe('Makefile');
    // Case folding applies to the name and extension like every other entry.
    expect(detectReferenceSourceLanguage('MAKEFILE.AM')).toBe('Makefile');
  });

  it('keeps the Makefile files manifests and adjacent behaviour unchanged', () => {
    // The same module already lists `makefile.am` as a manifest, so language
    // recognition must not lose that classification.
    expect(classifyReferenceSourcePath('Makefile.am')).toContain('manifest');
    expect(detectReferenceSourceLanguage('Dockerfile.dev')).toBe('Dockerfile');
    expect(detectReferenceSourceLanguage('src/index.ts')).toBe('TypeScript');
    expect(detectReferenceSourceLanguage('notes.unknownext')).toBe(null);
    // A bare `.am`/`.in` extension on another stem stays unrecognized.
    expect(detectReferenceSourceLanguage('audio.am')).toBe(null);
    expect(detectReferenceSourceLanguage('template.in')).toBe(null);
  });
});