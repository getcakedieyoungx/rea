import { describe, it, expect } from 'vitest';
import {
  parseDecoderDiscovery,
  DecoderDiscoveryBudgetError,
} from '../../../src/signals/parseDecoderDiscovery.js';
import type { InspectSignalDecodersInput } from '../../../src/domain/signals/signalDecoders.js';

const helpInput = (limit: number): InspectSignalDecodersInput =>
  ({
    query: '',
    decoder: 'uart',
    offset: 0,
    limit,
  }) as unknown as InspectSignalDecodersInput;

const helpText = (lineCount: number): string =>
  `${Array.from({ length: lineCount }, (_, i) => (i === 0 ? 'ID: uart' : `line ${String(i)}`)).join('\n')}\n`;

describe('sigrok decoder discovery line budget boundary', () => {
  it('accepts output with exactly the 65,536-line representation budget', () => {
    // Currently: the separator loop throws as soon as newline #65536 is seen
    // (`++separators >= 65536`), so a 65,536-line help text (which the comment
    // and error message define as the budget) is rejected as if it exceeded it.
    const parsed = parseDecoderDiscovery(helpText(65536), helpInput(1));

    expect(parsed.output_window.examined).toBe(65536);
    expect(parsed.output_window.unit).toBe('help-lines');
  });

  it('still rejects output that exceeds the 65,536-line budget', () => {
    expect(() =>
      parseDecoderDiscovery(helpText(65537), helpInput(1)),
    ).toThrow(DecoderDiscoveryBudgetError);
  });
});