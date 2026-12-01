import { describe, it, expect } from 'vitest';
import { homeDirectoryFromEnvironment } from '../../../src/config/homeDirectory.js';

describe('home resolution skips values that are only whitespace', () => {
  it('does not accept a whitespace-only HOME as the POSIX home directory', () => {
    // A home directory made of spaces is not a real location. Current code
    // treats any non-empty string as selected, so it returns '   ' instead of
    // falling through to the next candidate.
    const home = homeDirectoryFromEnvironment(
      { HOME: '   ', USERPROFILE: '/home/alice' },
      'linux',
    );

    expect(home).toBe('/home/alice');
  });

  it('does not accept a whitespace-only USERPROFILE on Windows', () => {
    // With USERPROFILE reduced to a tab, the drive spelling is the only usable
    // candidate. Current code returns the tab verbatim.
    const home = homeDirectoryFromEnvironment(
      { USERPROFILE: '\t', HOMEDRIVE: 'C:', HOMEPATH: '\\Users\\bob' },
      'win32',
    );

    expect(home).toBe('C:\\Users\\bob');
  });
});