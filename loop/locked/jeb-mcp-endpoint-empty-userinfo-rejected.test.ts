import { describe, it, expect } from 'vitest';

import { parseJebMcpEndpoint } from '../../../src/jeb/JebMcpEndpoint.js';

describe('JEB MCP endpoint userinfo spelling', () => {
  it('rejects an empty userinfo spelling instead of silently dropping the @', () => {
    // Control: the plain route is still accepted.
    expect(parseJebMcpEndpoint('http://127.0.0.1:8425/mcp').ok).toBe(true);

    // WHATWG resolves these to an empty username/password, so the existing
    // `url.username !== "" || url.password !== ""` guard never fires and the
    // "@" disappears from the normalized href. The documented contract is that
    // credentials are rejected rather than silently dropped.
    for (const value of [
      'http://@127.0.0.1:8425/mcp',
      'http://:@127.0.0.1:8425/mcp',
    ]) {
      expect(parseJebMcpEndpoint(value).ok, value).toBe(false);
    }
  });
});