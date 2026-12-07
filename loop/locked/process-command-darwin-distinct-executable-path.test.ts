import { describe, it, expect } from 'vitest';

import { matchesOwnedProcessCommand } from '../../../src/process/ProcessCommandIdentity.js';

describe('matchesOwnedProcessCommand: basename equality is not process identity', () => {
  it('does not match a different absolute executable path that shares a basename', () => {
    // Current code falls through to `basename(actual) === basename(expected)`
    // for every darwin command, so two completely different executables that
    // happen to be named `helper` are treated as the same owned process.
    expect(
      matchesOwnedProcessCommand(
        '/opt/evil/helper --run',
        '/usr/bin/helper --run',
        'darwin',
      ),
    ).toBe(false);
    expect(
      matchesOwnedProcessCommand(
        '/usr/bin/helper --run',
        '/opt/evil/helper --run',
        'darwin',
      ),
    ).toBe(false);
  });

  it('still accepts the darwin parenthesized executable-name form and exact commands', () => {
    expect(
      matchesOwnedProcessCommand(
        '(helper) --run',
        '/usr/bin/helper --run',
        'darwin',
      ),
    ).toBe(true);
    expect(
      matchesOwnedProcessCommand(
        '/usr/bin/helper --run',
        '/usr/bin/helper --run',
        'darwin',
      ),
    ).toBe(true);
    expect(
      matchesOwnedProcessCommand('helper', 'helper', 'darwin'),
    ).toBe(true);
  });
});