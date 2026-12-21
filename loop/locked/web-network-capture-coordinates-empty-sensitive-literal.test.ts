import { describe, it, expect } from 'vitest';

import { excludeCaptureCoordinates } from '../../../src/domain/webNetworkCaptureCoordinates.js';
import type { WebNetworkCapture } from '../../../src/domain/webNetworkCapture.js';

const capture = {
  format: 'har',
  container: {
    records_pointer: '/entries',
    numeric_literals: [{ pointer: '/entries/0/bytes', value: '42' }],
    redactions: [],
  },
  records: [
    {
      location: { kind: 'json-pointer', pointer: '/entries/0/request' },
      binary_fields: [{ pointer: '/entries/0/request/body', value: 'abc' }],
      numeric_literals: [{ pointer: '/entries/0/bytes', value: '42' }],
      redactions: [],
    },
  ],
  limitations: ['base limitation'],
} as unknown as WebNetworkCapture;

describe('excludeCaptureCoordinates empty sensitive declaration', () => {
  it('ignores an empty sensitive value instead of matching every coordinate', () => {
    const result = excludeCaptureCoordinates(capture, ['']);

    expect(result.records[0]?.location).toEqual({
      kind: 'json-pointer',
      pointer: '/entries/0/request',
    });
    expect(result.container.records_pointer).toBe('/entries');
    expect(result.records[0]?.binary_fields).toEqual([
      { pointer: '/entries/0/request/body', value: 'abc' },
    ]);
    expect(result.limitations).toEqual(['base limitation']);
  });

  it('still excludes a real literal when an empty value is also declared', () => {
    const result = excludeCaptureCoordinates(capture, ['', '/entries/0/request']);

    expect(result.records[0]?.location).toEqual({
      kind: 'unknown',
      reason: 'explicit-sensitive-value',
    });
    expect(result.limitations).toHaveLength(2);
  });
});