import { describe, expect, it } from 'vitest';

import { classifyReferenceSourcePath } from '../../../src/domain/referenceSourceClassification.js';

describe('reference source classification of non-source code trees', () => {
  it('does not classify a vendor code file as source', () => {
    const classifications = classifyReferenceSourcePath('node_modules/pkg/lib/index.js');
    expect(classifications).toContain('vendor');
    expect(classifications).not.toContain('source');
  });

  it('does not classify a generated code file as source', () => {
    const classifications = classifyReferenceSourcePath('dist/app.min.js');
    expect(classifications).toContain('generated');
    expect(classifications).not.toContain('source');
  });
});