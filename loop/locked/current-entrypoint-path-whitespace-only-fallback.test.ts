import { describe, it, expect } from 'vitest';
import { isAbsolute } from 'node:path';

import { normalizeEntrypointPath } from '../../../src/process/CurrentEntrypointPath.js';

describe('normalizeEntrypointPath treats a whitespace-only argv as no entrypoint', () => {
  it('returns undefined for values that are empty after trimming', () => {
    // Failing expectation today: only the empty string is treated as "no
    // entrypoint". A whitespace-only process.argv[1] (" ", "\t\n") falls through
    // to resolve() and produces a fabricated absolute path to a file named " "
    // in the current working directory, which no caller can distinguish from a
    // real script selection.
    expect(normalizeEntrypointPath(' ')).toBeUndefined();
    expect(normalizeEntrypointPath('\t\n')).toBeUndefined();
    expect(normalizeEntrypointPath('   \t ')).toBeUndefined();

    // Unchanged existing behaviour for the plain empty value.
    expect(normalizeEntrypointPath('')).toBeUndefined();
    expect(normalizeEntrypointPath(undefined)).toBeUndefined();
  });

  it('keeps resolving a real relative entrypoint to an absolute path', () => {
    const resolved = normalizeEntrypointPath('scripts/rea.mjs');
    expect(resolved).toBeDefined();
    expect(isAbsolute(resolved ?? '')).toBe(true);
    expect((resolved ?? '').endsWith('scripts/rea.mjs')).toBe(true);
  });
});