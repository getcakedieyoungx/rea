import { describe, it, expect } from 'vitest';
import { scheduleProcessInterval } from '../../../src/process/capture/ProcessTimer.js';

// Helper: capture either the returned timer or the thrown cause, and always
// cancel any timer that was actually scheduled so a failing assertion cannot
// leave a 1 ms interval running.
const attempt = (intervalMs: number) => {
  let timer: { cancel(): void } | undefined;
  let thrown: unknown;
  try {
    timer = scheduleProcessInterval(() => {}, intervalMs);
  } catch (cause: unknown) {
    thrown = cause;
  }
  timer?.cancel();
  return thrown;
};

describe('scheduleProcessInterval delay validation', () => {
  it('rejects an interval beyond the Node timer range instead of scheduling a 1 ms timer', () => {
    // Node clamps any delay above 2_147_483_647 (or below 1) to 1 ms, so an
    // interval of 3_000_000_000 ms becomes a 1 ms callback storm. The sibling
    // scheduleProcessDelay already rejects unrepresentable delays; the interval
    // factory must not silently mangle the caller's argument either.
    expect(attempt(3_000_000_000)).toBeInstanceOf(RangeError);
    expect(attempt(2_147_483_648)).toBeInstanceOf(RangeError);
  });

  it('rejects a fractional interval that Node would truncate', () => {
    // setInterval truncates a non-integer delay, so 1.5 ms silently becomes
    // 1 ms. An unrepresentable argument must be refused, not rounded.
    expect(attempt(1.5)).toBeInstanceOf(RangeError);
    expect(attempt(Number.NaN)).toBeInstanceOf(RangeError);
  });
});