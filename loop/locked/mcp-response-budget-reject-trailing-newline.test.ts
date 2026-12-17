import { describe, it, expect } from 'vitest';

import { parseMcpResponseBudget } from '../../../src/config/mcpResponseBudget.js';

describe('MCP response budget decimal syntax', () => {
  it('rejects a budget token with a trailing newline', () => {
    // "10485760\n" is not a bare decimal integer token; `$` without the m flag
    // still matches before a final line terminator, so the schema currently
    // coerces it with Number() and accepts it.
    expect(parseMcpResponseBudget('10485760\n').ok).toBe(false);
    expect(parseMcpResponseBudget('10485760\r\n').ok).toBe(false);
  });

  it('still accepts the exact minimum as plain digits', () => {
    const parsed = parseMcpResponseBudget('10485760');
    expect(parsed.ok).toBe(true);
  });
});