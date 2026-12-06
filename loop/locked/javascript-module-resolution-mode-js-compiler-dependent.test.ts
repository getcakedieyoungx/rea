import { describe, it, expect } from 'vitest';

import { moduleResolutionModeForJavaScriptReference } from '../../../src/domain/javascript/javascriptModuleResolutionMode.js';

describe('moduleResolutionModeForJavaScriptReference: bare .js owns no module format', () => {
  it('reports compiler-dependent for .js and .jsx sources with no explicit mode', () => {
    // A `.js`/`.jsx` file's format is decided by the enclosing package.json
    // ("type": "module" | "commonjs"), not by the extension, so the syntax
    // alone cannot claim "import". The .ts/.tsx branch already says so; the
    // current fallback incorrectly answers "import" here.
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.js', 'static-import'),
    ).toBe('compiler-dependent');
    expect(
      moduleResolutionModeForJavaScriptReference('src/view.jsx', 'static-import'),
    ).toBe('compiler-dependent');
  });

  it('still derives the modes the syntax or extension really owns', () => {
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.mjs', 'static-import'),
    ).toBe('import');
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.cjs', 'static-import'),
    ).toBe('require');
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.cts', 'static-import'),
    ).toBe('require');
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.mts', 'static-import'),
    ).toBe('import');
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.ts', 'static-import'),
    ).toBe('compiler-dependent');
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.tsx', 'static-import'),
    ).toBe('compiler-dependent');
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.js', 'require'),
    ).toBe('require');
    expect(
      moduleResolutionModeForJavaScriptReference('src/index.js', 'dynamic-import'),
    ).toBe('import');
    expect(
      moduleResolutionModeForJavaScriptReference(
        'src/index.js',
        'static-import',
        'require',
      ),
    ).toBe('require');
  });
});