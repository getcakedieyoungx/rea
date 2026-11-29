import { describe, it, expect } from 'vitest';

import {
  hasScheme,
  looksExternal,
} from '../../../src/domain/artifactPathSyntax.js';

describe('artifactPathSyntax drive-letter references', () => {
  it('does not treat an absolute Windows drive path as a URI scheme', () => {
    // A one-letter prefix is a drive letter, not a scheme: `hasScheme` accepts
    // `^[A-Za-z][A-Za-z0-9+.-]*:` and therefore reports `C:` as a scheme today.
    expect(hasScheme('C:\\project\\src\\main.ts')).toBe(false);
    expect(hasScheme('c:/project/src/main.ts')).toBe(false);
    expect(looksExternal('C:\\project\\src\\main.ts')).toBe(false);
    expect(looksExternal('c:/project/src/main.ts')).toBe(false);
  });

  it('still recognizes real schemes and protocol-relative references', () => {
    expect(hasScheme('https://example.com/a.ts')).toBe(true);
    expect(hasScheme('file:///tmp/a.ts')).toBe(true);
    expect(hasScheme('data:text/plain,x')).toBe(true);
    expect(looksExternal('//cdn.example.com/a.js')).toBe(true);
    expect(hasScheme('./relative/a.ts')).toBe(false);
  });
});