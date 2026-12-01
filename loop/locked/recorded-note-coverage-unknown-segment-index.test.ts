import { describe, it, expect } from 'vitest';
import { recordedNoteCoverageIssues } from '../../../src/domain/native/recordedCrashNoteCoverage.js';

// One aligned 12-byte note header with zero-length owner/descriptor payloads.
const note = (segmentIndex: number, offset: number) => ({
  segment_index: segmentIndex,
  location: { offset: String(offset), bytes: '12' },
  owner_location: { offset: String(offset + 12), bytes: '0' },
  descriptor_location: { offset: String(offset + 12), bytes: '0' },
});

const segments = [
  { index: 0, type: 'PT_NOTE', offset: '4096', file_size: '12' },
];

describe('Recorded ELF note coverage segment identity', () => {
  it('accepts one exactly covered PT_NOTE segment', () => {
    expect(recordedNoteCoverageIssues(segments, [note(0, 4096)], [])).toEqual(
      [],
    );
  });

  it('reports a retained note whose segment_index names no segment', () => {
    // Segment 1 does not exist, so nothing in the segment list can cover this
    // note; the note contradicts the recorded layout and must not be silent.
    const issues = recordedNoteCoverageIssues(
      segments,
      [note(0, 4096), note(1, 8192)],
      [],
    );
    expect(issues.length).toBeGreaterThan(0);
  });
});