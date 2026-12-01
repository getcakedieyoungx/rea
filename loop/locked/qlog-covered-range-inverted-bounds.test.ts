import { describe, it, expect } from 'vitest';

import { qlogCaptureFactsSchema } from '../../../src/domain/qlogCapture.js';

// Minimal facts record whose only variable is one stream's covered_ranges.
const factsWithCoveredRanges = (covered: { start: string; end: string }[]) => ({
  profile: 'aioquic-1.5.0-json-0.3',
  scope: 'all-recorded-events-before-selection',
  body_bytes: 'not-reported',
  clock: {
    unit: 'milliseconds',
    domain: 'unix-epoch',
    basis: 'selected-aioquic-profile-not-producer-authentication',
  },
  traces: [
    {
      trace_index: 0,
      location: { kind: 'json-pointer', pointer: '/traces/0' },
      event_count: 1,
      odcid: null,
      vantage_point: 'client',
      incomplete_fact_records: [],
      loss_declarations: [],
      streams: [
        {
          stream_id: '0',
          direction: 'sent',
          confidence: 'derived',
          scope: 'observed-stream-frame-ranges',
          contributions: [],
          covered_ranges: covered,
          unique_bytes: '0',
          frame_length_sum: '0',
          repeated_bytes: '0',
          reported_final_sizes: [],
        },
      ],
    },
  ],
});

describe('qlog covered byte ranges', () => {
  it('accepts ascending and single-byte covered ranges', () => {
    // Guards the fixture shape: a well-formed record with 0..9 and 5..5 must parse.
    expect(
      qlogCaptureFactsSchema.safeParse(
        factsWithCoveredRanges([
          { start: '0', end: '9' },
          { start: '5', end: '5' },
        ]),
      ).success,
    ).toBe(true);
  });

  it('rejects a covered range whose end precedes its start', () => {
    // A covered range with start > end describes a negative-length span, so it
    // cannot be a source-bound transport fact and must not be admitted.
    const result = qlogCaptureFactsSchema.safeParse(
      factsWithCoveredRanges([
        { start: '0', end: '9' },
        { start: '10', end: '4' },
      ]),
    );
    expect(result.success).toBe(false);
  });
});