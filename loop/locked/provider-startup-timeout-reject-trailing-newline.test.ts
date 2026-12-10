import { describe, it, expect } from 'vitest';

import { providerStartupTimeoutSchema } from '../../../src/config/providerStartupTimeout.js';

describe('providerStartupTimeoutSchema', () => {
  // `$` also matches immediately before a final newline, so the current
  // pattern admits "120000\n": Number("120000\n") is 120000 and the pipe
  // accepts it. A setting must be spelled as a decimal integer with no
  // surrounding characters, so a trailing line terminator must be rejected.
  it('rejects a decimal integer followed by a newline', () => {
    expect(providerStartupTimeoutSchema.safeParse('120000\n').success).toBe(
      false,
    );
  });

  it('still accepts a plain decimal integer', () => {
    expect(providerStartupTimeoutSchema.parse('120000')).toBe(120000);
  });
});