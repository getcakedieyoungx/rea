import { describe, it, expect } from 'vitest';

import { parseDecoderDiscovery } from '../../../src/signals/parseDecoderDiscovery.js';

describe('parseDecoderDiscovery help-line literal text', () => {
  it('preserves the producer carriage return inside a CRLF help record', () => {
    // The decoder help is producer text, not a normalized document: a help
    // record terminated by CRLF carries its CR in the retained line text,
    // exactly as the demangler parser keeps CR in the symbol text.
    const result = parseDecoderDiscovery(
      'ID: uart\r\nUART protocol decoder\r\nProtocol: UART\r\n',
      { query: '', decoder: 'uart', offset: 0 },
    );

    expect(result.decoders).toEqual([]);
    expect(result.help_lines).toEqual([
      { line_number: 1, text: 'ID: uart\r' },
      { line_number: 2, text: 'UART protocol decoder\r' },
      { line_number: 3, text: 'Protocol: UART\r' },
    ]);
    expect(result.output_window).toEqual({
      unit: 'help-lines',
      examined: 3,
      matching: 3,
      returned: 3,
      has_more: false,
    });
  });

  it('leaves LF-terminated help records and their numbering intact', () => {
    const result = parseDecoderDiscovery('ID: uart\nUART protocol decoder\n', {
      query: 'protocol',
      decoder: 'uart',
      offset: 0,
    });

    expect(result.help_lines).toEqual([
      { line_number: 2, text: 'UART protocol decoder' },
    ]);
    expect(result.output_window).toEqual({
      unit: 'help-lines',
      examined: 2,
      matching: 1,
      returned: 1,
      has_more: false,
    });
  });
});