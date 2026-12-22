import { describe, it, expect } from 'vitest';
import { classifyPackageImportTargetString } from '../../../src/domain/javascript/javascriptPackageImportAliases.js';

describe('package imports target validation', () => {
  it('rejects an empty target instead of inventing an external package name', () => {
    expect(classifyPackageImportTargetString('')).toEqual({
      kind: 'invalid',
      target: '',
    });
  });

  it('preserves valid local, external-package, and recursive target classifications', () => {
    expect(classifyPackageImportTargetString('./config.js')).toEqual({
      kind: 'relative',
      target: './config.js',
    });
    expect(classifyPackageImportTargetString('pkg/subpath')).toEqual({
      kind: 'external-package',
      target: 'pkg/subpath',
    });
    expect(classifyPackageImportTargetString('#other')).toEqual({
      kind: 'recursive',
      target: '#other',
    });
  });
});
