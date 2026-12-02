import { describe, it, expect } from 'vitest';

import { supportsNodeVersion } from '../../../src/domain/runtimeVersion.js';

describe('supportsNodeVersion answers unsupported instead of throwing', () => {
  it('returns false for a runtime version it cannot parse', () => {
    // process.versions.node can be replaced by wrappers, distro builds and
    // agent sandboxes. A pure predicate must report "unsupported"; leaking a
    // semver TypeError aborts the caller before it can print remediation.
    expect(() => supportsNodeVersion('22')).not.toThrow();
    expect(supportsNodeVersion('22')).toBe(false);

    expect(() => supportsNodeVersion('not a version')).not.toThrow();
    expect(supportsNodeVersion('not a version')).toBe(false);
  });

  it('still recognizes the supported families and rejects the untested ones', () => {
    expect(supportsNodeVersion('22.19.0')).toBe(true);
    expect(supportsNodeVersion('24.11.0')).toBe(true);
    expect(supportsNodeVersion('26.0.0')).toBe(true);
    expect(supportsNodeVersion('23.1.0')).toBe(false);
  });
});