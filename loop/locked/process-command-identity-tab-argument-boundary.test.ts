import { describe, it, expect } from 'vitest';
import { matchesOwnedProcessCommand } from '../../../src/process/ProcessCommandIdentity.js';

describe('matchesOwnedProcessCommand argument boundary', () => {
  it('accepts a tab between the executable and its first argument on linux', () => {
    // ps -o command / comm text can separate argv words with a tab; the current
    // prefix test only appends a single ASCII space, so this returns false.
    expect(matchesOwnedProcessCommand('node\tserver.js', 'node', 'linux')).toBe(
      true,
    );
  });

  it('accepts a tab when the expected command already carries arguments', () => {
    expect(
      matchesOwnedProcessCommand(
        'node\tserver.js\t--inspect',
        'node\tserver.js',
        'linux',
      ),
    ).toBe(true);
  });
});