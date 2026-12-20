import { describe, it, expect } from 'vitest';

import {
  ANALYSIS_VIEW_MESSAGE_BYTE_LIMIT,
  boundedViewMessages,
} from '../../../src/domain/analysisView/analysisViewCoverage.js';

// Same repeated-serialization upper bound the module documents for each message.
const messageWireBytes = (value: string): number => (value.length * 18 + 6) * 3;

const totalWireBytes = (values: readonly string[]): number =>
  values.reduce((sum, value) => sum + messageWireBytes(value), 0);

describe('boundedViewMessages byte budget', () => {
  it('never returns messages whose combined wire bytes exceed the limit for an oversized parent id', () => {
    const parentEvidenceId = `ev_${'a'.repeat(6000)}`;
    const messages = boundedViewMessages(
      ['x'.repeat(5000)],
      parentEvidenceId,
      'limitations',
    );

    expect(messages.length).toBeGreaterThan(0);
    // The omitted-notice embeds the parent id verbatim, so it alone blows the
    // 256 KiB message budget and the function returns a value larger than its
    // own documented bound.
    expect(totalWireBytes(messages)).toBeLessThanOrEqual(
      ANALYSIS_VIEW_MESSAGE_BYTE_LIMIT,
    );
  });

  it('retains short messages unchanged when they fit the budget', () => {
    const messages = boundedViewMessages(['short'], 'ev_short', 'limitations');

    expect(messages).toEqual(['short']);
    expect(totalWireBytes(messages)).toBeLessThanOrEqual(
      ANALYSIS_VIEW_MESSAGE_BYTE_LIMIT,
    );
  });
});