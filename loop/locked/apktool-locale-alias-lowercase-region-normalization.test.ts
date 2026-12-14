import { describe, it, expect } from 'vitest';
import {
  androidLocaleDirectorySuffix,
  classifyAndroidStringsTable,
} from '../../../src/domain/apktool/apktoolResourceAnalysis.js';

describe('android locale request alias normalization', () => {
  it('normalizes a lowercase region subtag instead of returning it unchanged', () => {
    // The documented owner of request aliases already maps "pt-BR" to "pt-rBR"
    // and "en-419" to "en-r419", but the same locale written with a lowercase
    // region falls through the case-sensitive pattern unchanged, so one locale
    // yields two different strings table suffixes.
    expect(androidLocaleDirectorySuffix('pt-br')).toBe('pt-rBR');
    expect(androidLocaleDirectorySuffix('fil-ph')).toBe('fil-rPH');

    // A locale whose suffix stays non-canonical is not selectable at all.
    expect(androidLocaleDirectorySuffix('pt-br')).toBe(
      androidLocaleDirectorySuffix('pt-BR'),
    );
  });

  it('keeps the canonical spellings it already accepts', () => {
    expect(androidLocaleDirectorySuffix('de')).toBe('de');
    expect(androidLocaleDirectorySuffix('pt-BR')).toBe('pt-rBR');
    expect(androidLocaleDirectorySuffix('en-419')).toBe('en-r419');
    expect(androidLocaleDirectorySuffix('pt-rBR')).toBe('pt-rBR');
    expect(classifyAndroidStringsTable('pt-rBR')).toEqual({
      kind: 'locale',
      locale: 'pt-rBR',
    });
  });
});