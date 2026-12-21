import { describe, it, expect } from 'vitest';
import { parseJebMcpEndpoint } from '../../../src/jeb/JebMcpEndpoint.js';

describe('JEB MCP endpoint path spelling', () => {
  it('rejects a path that only collapses to /mcp through dot segments', () => {
    // The endpoint contract says path segments beyond the /mcp route are
    // rejected rather than silently dropped; URL normalization must not turn
    // an extra-segment spelling into an accepted endpoint.
    const result = parseJebMcpEndpoint('http://127.0.0.1:8425/extra/../mcp');
    expect(result.ok).toBe(false);
  });

  it('still accepts the documented loopback /mcp endpoint', () => {
    const result = parseJebMcpEndpoint('http://127.0.0.1:8425/mcp');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.href).toBe('http://127.0.0.1:8425/mcp');
  });
});