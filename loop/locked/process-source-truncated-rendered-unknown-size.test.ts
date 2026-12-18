import { describe, expect, it } from 'vitest';

import {
  hasCaptureTruncation,
  processSourceTruncated,
  type ProcessCaptureTruncationDetails,
} from '../../../src/domain/process/processCaptureCoverage.js';

const emptyFilesystem = {
  files_limit: 0,
  depth_limit: 0,
  enumeration_truncated: false,
  enumeration_reasons: [],
  enumeration_omissions: [],
  hash_budget_bytes: 0,
  hashed_bytes: 0,
  hash_omissions: [],
} as const;

// The rendered-terminal retention schema documents that when normalization
// exceeds a bound before a frame's size is known, `unknown_size_frames`
// counts the other omissions separately from the size-known frame counters.
// `hasCaptureTruncation` therefore treats `unknown_size_frames > 0` as a
// truncation even when `observed_frames === retained_frames`, but
// `processSourceTruncated(capture, "terminal_rendered")` only checks
// `observed_frames > retained_frames` and reports the source as complete.
const details: ProcessCaptureTruncationDetails = {
  raw_terminal: {
    budget_bytes: 1024,
    observed_bytes: 0,
    retained_bytes: 0,
    observed_frames: 0,
    retained_frames: 0,
  },
  rendered_terminal: {
    budget_bytes: 1024,
    observed_bytes: 1024,
    retained_bytes: 1024,
    observed_frames: 1,
    retained_frames: 1,
    unknown_size_frames: 1,
  },
  filesystem_before: emptyFilesystem,
  filesystem_after: emptyFilesystem,
  process: {
    sample_limit: 0,
    sampling_partial: false,
    retained_samples: 0,
    sample_limit_reached: false,
    sampling_failures: 0,
    first_sampling_failure: null,
    coverage: "sampled",
  },
};

describe('process source truncation for rendered terminal frames', () => {
  it('reports terminal_rendered as truncated when unknown-size frames were omitted', () => {
    // Currently RED: processSourceTruncated returns false here, disagreeing
    // with hasCaptureTruncation for the very same truncation details.
    expect(hasCaptureTruncation(details)).toBe(true);
    expect(
      processSourceTruncated({ truncation_details: details } as never, 'terminal_rendered'),
    ).toBe(true);
  });

  it('still reports an untruncated capture as complete', () => {
    const complete: ProcessCaptureTruncationDetails = {
      ...details,
      rendered_terminal: {
        budget_bytes: 1024,
        observed_bytes: 1024,
        retained_bytes: 1024,
        observed_frames: 1,
        retained_frames: 1,
        unknown_size_frames: 0,
      },
    };
    expect(hasCaptureTruncation(complete)).toBe(false);
    expect(
      processSourceTruncated({ truncation_details: complete } as never, 'terminal_rendered'),
    ).toBe(false);
  });
});