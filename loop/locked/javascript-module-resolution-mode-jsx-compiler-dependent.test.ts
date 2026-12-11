import { describe, it, expect } from 'vitest';

import { moduleResolutionModeForJavaScriptReference } from '../../../src/domain/javascript/javascriptModuleResolutionMode.js';

describe('JavaScript module resolution mode for JSX sources', () => {
  it('treats a .jsx source as compiler-dependent for static and dynamic imports', () => {
    // A .jsx file reaches the same compiler pipeline that owns .js and .tsx, so
    // its import syntax alone cannot decide ESM versus CommonJS. The extension
    // list only names .js/.ts/.tsx, so .jsx falls through to the "import"
    // default and reports a mode the loader never established.
    expect(
      moduleResolutionModeForJavaScriptReference('App.jsx', 'static-import'),
    ).toBe('compiler-dependent');
    expect(
      moduleResolutionModeForJavaScriptReference('App.jsx', 'dynamic-import'),
    ).toBe('compiler-dependent');
    // The extension is lower-cased before comparison, so the uppercase spelling
    // reaches the same missing branch.
    expect(
      moduleResolutionModeForJavaScriptReference('App.JSX', 'static-import'),
    ).toBe('compiler-dependent');
  });

  it('keeps syntax-owned and extension-owned modes unchanged', () => {
    // require syntax owns the mode regardless of the source extension.
    expect(moduleResolutionModeForJavaScriptReference('App.jsx', 'require')).toBe(
      'require',
    );
    expect(
      moduleResolutionModeForJavaScriptReference('App.cjs', 'static-import'),
    ).toBe('require');
    expect(
      moduleResolutionModeForJavaScriptReference('App.mjs', 'static-import'),
    ).toBe('import');
    expect(
      moduleResolutionModeForJavaScriptReference('App.tsx', 'static-import'),
    ).toBe('compiler-dependent');
    // An explicit source format always wins over extension inference.
    expect(
      moduleResolutionModeForJavaScriptReference('App.js', 'static-import', 'require'),
    ).toBe('require');
  });
});