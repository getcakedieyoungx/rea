import { describe, it, expect } from 'vitest';
import { lookupExactPackageImport } from '../../../src/domain/javascript/javascriptPackageImportAliases.js';

describe('lookupExactPackageImport only lets a selectable pattern hide an exact miss', () => {
  it('reports an undefined alias as missing when the declared patterns cannot select it', () => {
    // `#internal/*` can never name `#config`, so Node resolves `#config` to
    // nothing and the package `imports` map simply has no such key. Today any
    // pattern key, matching or not, forces "pattern-unresolved" and hides that
    // definite absence, so both expectations below fail.
    expect(
      lookupExactPackageImport(
        { '#internal/*': './src/internal/*.js', '#other/*': './src/other/*.js' },
        '#config',
      ),
    ).toEqual({ kind: 'missing-key', declared: ['#internal/*', '#other/*'] });

    expect(
      lookupExactPackageImport({ '#internal/*': './src/internal/*.js' }, '#config'),
    ).toEqual({ kind: 'missing-key', declared: ['#internal/*'] });
  });

  it('keeps a matching wildcard unresolved and still finds exact keys', () => {
    expect(
      lookupExactPackageImport({ '#internal/*': './src/internal/*.js' }, '#internal/a'),
    ).toEqual({ kind: 'pattern-unresolved', declared: ['#internal/*'] });

    expect(
      lookupExactPackageImport(
        { '#config': './config.cjs', '#internal/*': './src/*.js' },
        '#config',
      ),
    ).toEqual({
      kind: 'found',
      target: './config.cjs',
      declared: ['#config', '#internal/*'],
    });
  });
});
