import { describe, it, expect } from 'vitest';

import { browserObservationEndpointSchema } from '../../../src/domain/browserObservation.js';

describe('CDP endpoint explicit default port', () => {
  it('accepts an explicit port 80 on the loopback HTTP discovery endpoint', () => {
    // https://127.0.0.1:80 spells an explicit port, but WHATWG URL drops the
    // default port so `url.port` is empty. Current code requires a non-empty
    // normalized port and rejects this explicit endpoint.
    const parsed = browserObservationEndpointSchema.safeParse(
      'http://127.0.0.1:80',
    );

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.transport).toBe('http_discovery');
      expect(parsed.data.url).toBe('http://127.0.0.1');
    }
  });

  it('accepts an explicit port 80 on a loopback browser WebSocket endpoint', () => {
    // ws: also defaults to port 80, so an explicit `:80` is normalized away
    // by the URL parser and the socket authority is treated as portless.
    const parsed = browserObservationEndpointSchema.safeParse(
      'ws://127.0.0.1:80/devtools/browser/abc123',
    );

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.transport).toBe('browser_websocket');
      expect(parsed.data.recorded).toBe(
        'ws://127.0.0.1/devtools/browser/[REDACTED]',
      );
    }
  });
});