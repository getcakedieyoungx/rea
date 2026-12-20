import { describe, it, expect } from 'vitest';

import { parseDecoderDiscovery } from '../../../src/signals/parseDecoderDiscovery.js';

const uartHelp = (text: string) => ({
  decoder: 'uart',
  query: '',
  offset: 0,
  limit: null,
});

describe('parseDecoderDiscovery help line text fidelity', () => {
  it('preserves a lone surrogate code unit in a decoder help line', () => {
    // Help lines are literal producer text. copyText() round-trips the string
    // through a UTF-16LE Buffer, which replaces an unpaired surrogate
    // (\uD800 below) with U+FFFD, silently changing the retained text.
    const text = 'ID: uart\nlabel \uD800 end\nplain line\n';
    const result = parseDecoderDiscovery(text, uartHelp(text));

    expect(result.help_lines).toHaveLength(3);
    expect(result.help_lines[1]?.text).toBe('label \uD800 end');
    expect(result.help_lines[2]?.text).toBe('plain line');
  });

  it('preserves a lone low surrogate and still returns ordinary text unchanged', () => {
    const text = 'ID: uart\nlow \uDC00 tail\nother\n';
    const result = parseDecoderDiscovery(text, uartHelp(text));

    expect(result.help_lines[1]?.text).toBe('low \uDC00 tail');
    expect(result.help_lines[0]?.text).toBe('ID: uart');
  });
});