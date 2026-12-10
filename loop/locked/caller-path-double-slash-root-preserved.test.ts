import { describe, it, expect } from 'vitest';
import { absoluteCallerPath } from '../../../src/filesystem/callerPath.js';

// POSIX leaves the meaning of a leading `//` (as opposed to `/`) up to the
// implementation, so a caller-selected path must keep it: collapsing it to `/`
// can name a different file on hosts that treat `//host/...` as a distinct
// root. Interior `.` segments and repeated separators are still removed.
describe('POSIX caller path with an implementation-defined double-slash root', () => {
  it('keeps the // root when normalizing interior segments', () => {
    expect(
      absoluteCallerPath('//srv//./pay//p.bin', { platform: 'linux' }),
    ).toBe('//srv/pay/p.bin');
  });

  it('keeps the // root for a bare two-segment path', () => {
    expect(absoluteCallerPath('//srv/pay', { platform: 'linux' })).toBe(
      '//srv/pay',
    );
  });
});