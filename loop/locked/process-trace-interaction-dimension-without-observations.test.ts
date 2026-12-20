import { describe, it, expect } from 'vitest';
import { traceCoversObservedDimension } from '../../../src/domain/process/processTraceDimensionProjection.js';

const emptyCapture = {
  frames: [],
  rendered_frames: [],
  interactions: [],
  lifecycle: [],
  filesystem: [],
  process: [],
} as never;

const declaredSources = new Set<never>() as unknown as ReadonlySet<
  "interaction"
>;

describe('process trace interaction dimension coverage', () => {
  it('does not require a declared interaction source when neither capture observed interaction', () => {
    expect(
      traceCoversObservedDimension(
        "interaction",
        declaredSources as never,
        emptyCapture,
        emptyCapture,
      ),
    ).toBe(true);
  });
});