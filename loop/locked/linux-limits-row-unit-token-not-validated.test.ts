import { describe, expect, it } from 'vitest';

import { clampLinuxResourceLimits } from '../../../src/process/LinuxResourceLimits.js';

const configured = {
  address_space_bytes: 1024 ** 3,
  file_bytes: 64 * 1024 ** 2,
  cpu_seconds: 30,
} as const;

const report = (units: {
  readonly address: string;
  readonly file: string;
  readonly cpu: string;
}): string =>
  [
    'Limit                     Soft Limit           Hard Limit           Units',
    `Max address space         unlimited            unlimited            ${units.address}`,
    `Max cpu time              unlimited            unlimited            ${units.cpu}`,
    `Max file size             unlimited            unlimited            ${units.file}`,
  ].join('\n');

describe('clampLinuxResourceLimits kernel report units', () => {
  it('rejects a row whose units column is not the unit it interprets', () => {
    // Each /proc/self/limits row states its own unit in the third value column.
    // Reading "kilobytes"/"megabytes"/"milliseconds" as bytes/seconds silently
    // bounds the producer at the wrong magnitude, so the row must be refused.
    expect(() =>
      clampLinuxResourceLimits(
        configured,
        report({
          address: 'kilobytes',
          file: 'megabytes',
          cpu: 'milliseconds',
        }),
      ),
    ).toThrow(/units/u);
  });

  it('clamps with the units the kernel actually reported', () => {
    expect(
      clampLinuxResourceLimits(
        configured,
        report({ address: 'bytes', file: 'bytes', cpu: 'seconds' }),
      ),
    ).toEqual(configured);
  });
});