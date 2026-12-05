import { describe, it, expect } from 'vitest';
import { createServerIdentity } from '../../../src/serverIdentity.js';

describe('server identity registration path comparison', () => {
  it('does not report a restart when the registered path differs only in spelling', () => {
    const identity = createServerIdentity({
      startedAt: '2026-01-01T00:00:00.000Z',
      commandPath: '/opt/rea/./dist/cli.js',
      expected: { server_path: '/opt/rea/dist/cli.js' },
    });

    // Both spellings name the same file, so no registration reason may be raised.
    expect(identity.alignment.reasons).toEqual([]);
    expect(identity.alignment.state).toBe('aligned');
    expect(identity.alignment.remediation).toBeNull();
  });
});