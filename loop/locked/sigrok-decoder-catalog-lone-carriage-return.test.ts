import { describe, it, expect } from 'vitest';

import { parseDecoderDiscovery } from '../../../src/signals/parseDecoderDiscovery.js';
import type { InspectSignalDecodersInput } from '../../../src/domain/signals/signalDecoders.js';

const catalogInput = {
  query: '',
  decoder: null,
  offset: 0,
  limit: null,
} as unknown as InspectSignalDecodersInput;

describe('sigrok decoder catalog line terminators', () => {
  it('splits catalog records on a lone carriage return', () => {
    // Only `\r` separates the heading and the two records. The catalog branch
    // splits on /\r?\n/u, so the whole output stays one line, the heading is
    // not found and this valid catalog throws
    // "sigrok decoder catalog heading is missing".
    const text = 'Supported protocol decoders:\r  uart   UART\r  spi    SPI\r';

    const parsed = parseDecoderDiscovery(text, catalogInput);

    expect(parsed.decoders).toEqual([
      { id: 'uart', name: 'UART' },
      { id: 'spi', name: 'SPI' },
    ]);
  });

  it('keeps LF and CRLF catalogs byte-equivalent in their records', () => {
    const body = 'Supported protocol decoders:\n  uart   UART';
    const lf = parseDecoderDiscovery(`${body}\n`, catalogInput);
    const crlf = parseDecoderDiscovery(`${body.replace(/\n/gu, '\r\n')}\r\n`, catalogInput);

    expect(lf.decoders).toEqual([{ id: 'uart', name: 'UART' }]);
    expect(crlf.decoders).toEqual([{ id: 'uart', name: 'UART' }]);
  });
});