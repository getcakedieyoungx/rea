import { describe, it, expect } from 'vitest';

import { PendingOperations } from '../../../src/process/PendingOperations.js';

// Node schedules any setTimeout delay above this signed 32-bit boundary as a
// 1 ms timer, so an over-range timeout resolves the correlated operation with
// its timeout value almost immediately instead of waiting for a real reply.
const TIMER_SAFE_MAXIMUM_MS = 2_147_483_647;

const nextTick = (ms: number): Promise<'still-pending'> =>
  new Promise((resolve) => {
    setTimeout(() => resolve('still-pending'), ms);
  });

describe('PendingOperations: timeout above the signed 32-bit timer range', () => {
  it('does not settle a long timeout after ~1 ms', async () => {
    const operations = new PendingOperations<string, string>();
    const controller = new AbortController();
    const pending = operations.wait('op-1', {
      signal: controller.signal,
      timeoutMs: TIMER_SAFE_MAXIMUM_MS + 1,
      timeoutValue: () => 'timed-out',
      cancelledValue: () => 'cancelled',
    });

    const early = await Promise.race([pending, nextTick(50)]);
    controller.abort();
    await pending;

    // Failing expectation today: the overflowed timer fires after ~1 ms and
    // resolves the wait with 'timed-out', so `early` is 'timed-out'.
    expect(early).toBe('still-pending');
  });

  it('still reports the timeout value for a delay inside the timer range', async () => {
    const operations = new PendingOperations<string, string>();
    await expect(
      operations.wait('op-2', {
        timeoutMs: 1,
        timeoutValue: () => 'timed-out',
        cancelledValue: () => 'cancelled',
      }),
    ).resolves.toBe('timed-out');
  });
});