import { describe, it, expect } from 'vitest';
import { rizinInputSchema } from '../../../src/domain/reverseEngineering.js';

describe('rizin command line admission', () => {
  it('rejects a command that is only whitespace instead of forwarding a no-op', () => {
    for (const command of ['   ', '\t', ' \t ']) {
      const parsed = rizinInputSchema.safeParse({ path: '/bin/ls', command });
      expect(parsed.success).toBe(false);
    }
  });

  it('still admits a real command line verbatim', () => {
    const parsed = rizinInputSchema.safeParse({
      path: '/bin/ls',
      command: 'pd 10 @ 0x1000',
    });
    expect(parsed.success).toBe(true);
    expect(parsed.success ? parsed.data.command : null).toBe('pd 10 @ 0x1000');
  });
});