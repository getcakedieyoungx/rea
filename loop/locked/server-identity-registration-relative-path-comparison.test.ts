import { describe, it, expect } from 'vitest';

import { createServerIdentity } from '../../../src/serverIdentity.js';

describe('server identity registration path comparison', () => {
  it('treats the same relative spelling on both sides as one registration path', () => {
    const identity = createServerIdentity({
      startedAt: '2026-01-01T00:00:00.000Z',
      commandPath: 'rea',
      expected: { server_path: 'rea' },
    });

    // Fails today: expected.server_path is resolved, commandPath is not, so the
    // identical spelling "rea" is reported as a registration path mismatch.
    expect(identity.alignment.reasons).toEqual([]);
    expect(identity.alignment.state).toBe('aligned');
    expect(identity.server.command_path).toBe('rea');
  });

  it('still reports a mismatch for paths that differ after normalization', () => {
    const identity = createServerIdentity({
      startedAt: '2026-01-01T00:00:00.000Z',
      commandPath: 'rea',
      expected: { server_path: './dist/rea' },
    });

    expect(identity.alignment.reasons).toEqual(['registration_path_mismatch']);
    expect(identity.alignment.state).toBe('mcp_server_restart_required');
  });
});