import { describe, it, expect } from 'vitest';
import { fileSnapshotPartialObservationSchema } from '../../../src/domain/fileSnapshotObservation.js';

const admittedSha256 = 'a'.repeat(64);

const overCapacityObservation = (
  sourceBytesAtLeast: number,
  maximumBytes: number,
) => ({
  kind: 'file-snapshot-read',
  path: '/tmp/sample.bin',
  admitted_sha256: admittedSha256,
  capture: {
    status: 'over-capacity',
    source_bytes_at_least: sourceBytesAtLeast,
    maximum_bytes: maximumBytes,
  },
});

describe('file snapshot over-capacity observation invariants', () => {
  it('rejects an over-capacity capture that claims fewer source bytes than the maximum it exceeded', () => {
    const contradictory = overCapacityObservation(10, 1024 * 1024);
    const parsed = fileSnapshotPartialObservationSchema.safeParse(contradictory);
    expect(parsed.success).toBe(false);
  });

  it('still accepts an over-capacity capture whose source reaches the maximum', () => {
    const consistent = overCapacityObservation(1024 * 1024, 1024 * 1024);
    const parsed = fileSnapshotPartialObservationSchema.safeParse(consistent);
    expect(parsed.success).toBe(true);
  });
});