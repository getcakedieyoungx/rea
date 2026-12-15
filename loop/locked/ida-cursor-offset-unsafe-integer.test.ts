import { describe, it, expect } from 'vitest';

import { cursorSchema } from '../../../src/ida/IdaProtocolValues.js';

describe('IDA pagination cursor offsets', () => {
  it('rejects a next offset that cannot be represented exactly', () => {
    // 2 ** 53 is integral and nonnegative, so the current schema accepts it,
    // yet the offset it denotes is not a safe integer and any further
    // arithmetic on it silently rounds. Exactly one expectation fails today:
    //   expected true to be false  (parsed.success === true)
    expect(cursorSchema.safeParse({ next: 2 ** 53 }).success).toBe(false);
  });

  it('still accepts the largest safe offset and the finished marker', () => {
    expect(
      cursorSchema.safeParse({ next: Number.MAX_SAFE_INTEGER }).success,
    ).toBe(true);
    expect(cursorSchema.safeParse({ done: true }).success).toBe(true);
  });
});