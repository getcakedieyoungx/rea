import { describe, it, expect } from 'vitest';

import { prefixedDigestSchema } from '../../../src/domain/digests.js';

const HEX64 = 'a'.repeat(64);

describe('prefixedDigestSchema trailing line terminator', () => {
  it('rejects a prefixed digest whose match ends at a trailing newline', () => {
    // `$` without the `m` flag also matches before a final line terminator, so
    // `"webmcp_<64 hex>\n"` currently satisfies the pattern even though it is
    // not a digest. The schema must reject it.
    const schema = prefixedDigestSchema('webmcp');
    expect(schema.safeParse(`webmcp_${HEX64}\n`).success).toBe(false);
    expect(schema.safeParse(`webmcp_${HEX64}\r\n`).success).toBe(false);
  });

  it('keeps accepting the canonical prefixed digest and rejecting wrong shapes', () => {
    const schema = prefixedDigestSchema('webmcp');
    expect(schema.safeParse(`webmcp_${HEX64}`).success).toBe(true);
    expect(schema.safeParse(`artifact_${HEX64}`).success).toBe(false);
    expect(schema.safeParse(`webmcp_${HEX64.toUpperCase()}`).success).toBe(
      false,
    );
  });
});