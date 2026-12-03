import { describe, it, expect } from 'vitest';
import { classifyReferenceSourcePath } from '../../../src/domain/referenceSourceClassification.js';

describe('reference source classification keeps vendored and generated code out of source', () => {
  it('does not label a code file under node_modules, vendor or dist as source', () => {
    // The filename rule adds "source" for every code extension unconditionally,
    // while the directory rule deliberately refuses to add "source" once the
    // path is vendor or generated. Fails today: each result also contains
    // "source", e.g. ["source", "vendor"] and ["generated", "source"].
    expect(classifyReferenceSourcePath('node_modules/left-pad/index.js')).toEqual([
      'vendor',
    ]);
    expect(classifyReferenceSourcePath('vendor/github.com/x/y.go')).toEqual([
      'vendor',
    ]);
    expect(classifyReferenceSourcePath('dist/bundle.min.js')).toEqual([
      'generated',
    ]);
  });

  it('still labels project code under a source directory as source', () => {
    expect(classifyReferenceSourcePath('src/app/main.ts')).toEqual(['source']);
  });
});