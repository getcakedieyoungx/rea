import { describe, it, expect } from 'vitest';
import { classifyReferenceSourcePath } from '../../../src/domain/referenceSourceClassification.js';

describe('reference source classification of an empty path', () => {
  it('reports unknown instead of claiming source without evidence', () => {
    // No directory segment and no filename exists, so nothing establishes a
    // source classification. The function's own fallback for unclassifiable
    // inputs is "unknown"; an empty path is exactly that case.
    // Fails today: both calls currently return ['source'].
    expect(classifyReferenceSourcePath('')).toEqual(['unknown']);
    expect(classifyReferenceSourcePath('/')).toEqual(['unknown']);
  });

  it('keeps classifying real paths exactly as before', () => {
    expect(classifyReferenceSourcePath('src/app.ts')).toEqual(['source']);
    expect(classifyReferenceSourcePath('node_modules/pkg/index.js')).toEqual([
      'source',
      'vendor',
    ]);
    expect(classifyReferenceSourcePath('LICENSE')).toEqual(['documentation']);
  });
});