import { describe, it, expect } from 'vitest';

import {
  objdumpInputSchema,
  rizinInputSchema,
} from '../../../src/domain/reverseEngineering.js';

describe('reverse-engineering tool paths reject NUL bytes', () => {
  it('rejects an objdump path that contains a NUL byte', () => {
    // FAILS today: `path: z.string().min(1)` accepts "/tmp/a\u0000b", so an
    // unnameable path is admitted and only fails deep inside the filesystem
    // call. Every other local-path input in the repo uses
    // localPathStringSchema, which is NUL-free by construction.
    const parsed = objdumpInputSchema.safeParse({
      path: '/tmp/a\u0000b',
      operation: 'file_headers',
    });
    expect(parsed.success).toBe(false);
  });

  it('rejects a rizin path that contains a NUL byte but keeps ordinary paths', () => {
    expect(
      rizinInputSchema.safeParse({ path: '/tmp/a\u0000b', command: 'iz' })
        .success,
    ).toBe(false);

    expect(
      objdumpInputSchema.safeParse({
        path: '/tmp/sample.bin',
        operation: 'file_headers',
      }).success,
    ).toBe(true);
    expect(
      rizinInputSchema.safeParse({ path: '/tmp/sample.bin', command: 'iz' })
        .success,
    ).toBe(true);
  });
});
