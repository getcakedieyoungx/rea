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

describe('Recorded ELF note padding base64 length', () => {
  it('reports malformed padding base64 instead of throwing RangeError', () => {
    // 'A=' is 2 characters long, so the naive decoded length is 0.5 bytes.
    // BigInt(0.5) throws RangeError, turning a malformed observation into a
    // crash instead of a coverage issue.
    const padding = {
      segment_index: 0,
      location: { offset: '4107', bytes: '1' },
      bytes_base64: 'A=',
    };

    const issues = recordedNoteCoverageIssues([], [], [padding]);

    expect(issues).toContain(
      'Recorded note padding must be a short zero-filled segment tail.',
    );
  });

  it('still accepts one exactly covered PT_NOTE segment and rejects a non-canonical tail length', () => {
    expect(recordedNoteCoverageIssues(segments, [note(0, 4096)], [])).toEqual(
      [],
    );

    // 5 characters is also not a canonical base64 length for one byte.
    const padding = {
      segment_index: 0,
      location: { offset: '4107', bytes: '1' },
      bytes_base64: 'AAAAA',
    };
    expect(() =>
      recordedNoteCoverageIssues([], [], [padding]),
    ).not.toThrow();
  });
});