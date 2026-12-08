import { describe, it, expect } from 'vitest';

import { projectReportedRuntimeUrl } from '../../../src/inspector/JavaScriptRuntimeScope.js';

describe('projectReportedRuntimeUrl node: builtin specifiers', () => {
  it('rejects the bare node: scheme with no module name', () => {
    // "node:" alone names no module: the builtin branch guards on
    // `value.length > 0`, which is true for the prefix itself, so the empty
    // specifier is authorized as a builtin location. Failing today.
    const decision = projectReportedRuntimeUrl('node:');

    expect(decision).toEqual({ allowed: false, reason: 'unsupported_url' });
  });

  it('still accepts a real Node builtin specifier', () => {
    expect(projectReportedRuntimeUrl('node:fs')).toEqual({
      allowed: true,
      location: { kind: 'builtin', specifier: 'node:fs' },
    });
  });
});