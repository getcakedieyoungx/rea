import { describe, it, expect } from 'vitest';

import {
  classifyReferenceSourcePath,
  detectReferenceSourceLanguage,
} from '../../../src/domain/referenceSourceClassification.js';

describe('reference source recognition for GNU make include files', () => {
  it('names the Make language for a .mk include file', () => {
    // Fails today: the module gives Make a language only on the extensionless
    // `makefile`/`gnumakefile` branch, and the extension table has no `mk`
    // entry, so every include file reports no language and language-gated
    // callers skip it.
    expect(detectReferenceSourceLanguage('common.mk')).toBe('Makefile');
    expect(detectReferenceSourceLanguage('build/rules/Android.mk')).toBe(
      'Makefile',
    );
    // Case folding applies to the extension like every other entry.
    expect(detectReferenceSourceLanguage('Rules.MK')).toBe('Makefile');
  });

  it('classifies a .mk file as source instead of unknown', () => {
    // Fails today: `mk` is also absent from CODE_EXTENSIONS, so the classifier
    // falls through to the empty-set branch and reports "unknown" for a real
    // build-language source file.
    expect(classifyReferenceSourcePath('common.mk')).toEqual(['source']);
    expect(classifyReferenceSourcePath('src/build/Android.mk')).toContain(
      'source',
    );
  });

  it('keeps adjacent behaviour unchanged', () => {
    expect(detectReferenceSourceLanguage('src/index.ts')).toBe('TypeScript');
    expect(detectReferenceSourceLanguage('notes.unknownext')).toBe(null);
    expect(classifyReferenceSourcePath('package.json')).toContain('manifest');
  });
});