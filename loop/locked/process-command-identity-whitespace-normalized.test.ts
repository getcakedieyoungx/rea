import { describe, it, expect } from 'vitest';

import { matchesOwnedProcessCommand } from '../../../src/process/ProcessCommandIdentity.js';

describe('matchesOwnedProcessCommand whitespace normalization', () => {
  it('matches the same argv when the process table separates arguments with a tab', () => {
    // `ps` prints the joined argv without preserving the original separators, so
    // the same owned process can appear as "node\t/opt/app/main.js" or with a
    // run of spaces. The current implementation only trims the ends and then
    // requires the literal `"node /opt/app/main.js "` prefix, so every such
    // process is reported as not owned.
    expect(
      matchesOwnedProcessCommand(
        'node\t/opt/app/main.js',
        'node /opt/app/main.js',
        'linux',
      ),
    ).toBe(true);
    expect(
      matchesOwnedProcessCommand(
        'node   /opt/app/main.js --inspect',
        'node /opt/app/main.js --inspect',
        'linux',
      ),
    ).toBe(true);
  });

  it('still requires the same executable and arguments', () => {
    expect(
      matchesOwnedProcessCommand(
        'node /opt/app/main.js',
        'node /opt/app/main.js',
        'linux',
      ),
    ).toBe(true);
    // A shared prefix is not ownership: different trailing arguments must fail.
    expect(
      matchesOwnedProcessCommand(
        'node /opt/app/other.js',
        'node /opt/app/main.js',
        'linux',
      ),
    ).toBe(false);
    expect(
      matchesOwnedProcessCommand(
        'deno /opt/app/main.js',
        'node /opt/app/main.js',
        'linux',
      ),
    ).toBe(false);
  });
});