import { describe, it, expect } from 'vitest';

import { moduleResolutionModeForJavaScriptReference } from '../../../src/domain/javascript/javascriptModuleResolutionMode.js';

describe('moduleResolutionModeForJavaScriptReference derives mode from dotfile source names', () => {
  it('classifies a source whose whole basename is .cjs or .cts as require', () => {
    // posix.extname returns "" for a dotfile basename, so the explicit
    // CommonJS suffix table is bypassed and these currently fall through to
    // the default "import" mode.
    expect(
      moduleResolutionModeForJavaScriptReference('.cjs', 'static-import'),
    ).toBe('require');
    expect(
      moduleResolutionModeForJavaScriptReference('.cts', 'static-import'),
    ).toBe('require');
    // Nested dotfiles fail the same way: the basename is still just ".cjs".
    expect(
      moduleResolutionModeForJavaScriptReference('lib/.cjs', 'static-import'),
    ).toBe('require');
  });

  it('keeps the existing extension and explicit-mode precedence intact', () => {
    expect(
      moduleResolutionModeForJavaScriptReference('lib/index.cjs', 'static-import'),
    ).toBe('require');
    expect(
      moduleResolutionModeForJavaScriptReference('lib/index.mts', 'static-import'),
    ).toBe('import');
    expect(
      moduleResolutionModeForJavaScriptReference('lib/index.ts', 'static-import'),
    ).toBe('compiler-dependent');
    expect(
      moduleResolutionModeForJavaScriptReference(
        'lib/index.cjs',
        'static-import',
        'import',
      ),
    ).toBe('import');
  });
});