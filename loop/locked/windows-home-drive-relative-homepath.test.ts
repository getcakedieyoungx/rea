import { describe, it, expect } from 'vitest';
import { homeDirectoryFromEnvironment } from '../../../src/config/homeDirectory.js';

describe('Windows home resolution from HOMEDRIVE and HOMEPATH', () => {
  it('joins a HOMEPATH without its own leading separator into an absolute drive path', () => {
    const home = homeDirectoryFromEnvironment(
      { HOMEDRIVE: 'C:', HOMEPATH: 'Users\\alice' },
      'win32',
    );

    // "C:" + "Users\\alice" is the drive-relative spelling "C:Users\alice",
    // which Windows resolves against that drive's per-process current
    // directory instead of the user profile. The selected home must be the
    // absolute path "C:\Users\alice".
    expect(home).toBe('C:\\Users\\alice');
  });

  it('still accepts a conventional HOMEPATH that already starts with a separator', () => {
    expect(
      homeDirectoryFromEnvironment(
        { HOMEDRIVE: 'D:', HOMEPATH: '\\Profiles\\bob' },
        'win32',
      ),
    ).toBe('D:\\Profiles\\bob');
  });
});