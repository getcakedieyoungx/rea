import { describe, it, expect } from 'vitest';

import { parseBytePattern } from '../../../src/domain/native/bytePattern.js';

describe('parseBytePattern wildcard byte masks', () => {
  it('keeps an explicit mask byte on a wildcard byte', () => {
    // A wildcard byte has no fixed value, but the caller-supplied mask byte
    // still selects which bits of the searched byte are compared. The current
    // implementation forces every `??` mask to 0, so a single wildcard with a
    // mask is rejected as "Pattern must constrain at least one bit".
    const parsed = parseBytePattern('??', '0f');

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.bytes).toEqual([0]);
    expect(parsed.value.masks).toEqual([0x0f]);
  });

  it('keeps the wildcard mask in a mixed pattern instead of silently dropping it', () => {
    // `??` still means "no required value", but its mask must not be discarded:
    // dropping it makes the search match bytes the caller excluded.
    const parsed = parseBytePattern('?? ff', '0f ff');

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.bytes).toEqual([0, 0xff]);
    expect(parsed.value.masks).toEqual([0x0f, 0xff]);
  });
});