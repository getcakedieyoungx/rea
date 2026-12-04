import { describe, it, expect } from 'vitest';

import { readPngHeaderDimensions } from '../../../src/domain/pngHeader.js';

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

interface IhdrFields {
  readonly width?: number;
  readonly height?: number;
  readonly bitDepth?: number;
  readonly colourType?: number;
  readonly compression?: number;
  readonly filter?: number;
  readonly interlace?: number;
}

/** Build one complete 33-byte PNG IHDR chunk (length, type, 13 data bytes, CRC). */
const ihdr = (fields: IhdrFields = {}): Buffer => {
  const bytes = Buffer.alloc(33);
  PNG_SIGNATURE.copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write('IHDR', 12, 'latin1');
  bytes.writeUInt32BE(fields.width ?? 800, 16);
  bytes.writeUInt32BE(fields.height ?? 600, 20);
  bytes[24] = fields.bitDepth ?? 8;
  bytes[25] = fields.colourType ?? 6;
  bytes[26] = fields.compression ?? 0;
  bytes[27] = fields.filter ?? 0;
  bytes[28] = fields.interlace ?? 0;
  return bytes;
};

describe('PNG IHDR colour type validation', () => {
  it('rejects the colour types the PNG specification does not define', () => {
    // The IHDR colour type byte (offset 25) is never read, so both of these
    // undefined colour types (1 and 5) are currently reported as real
    // dimensions instead of an invalid header.
    expect(readPngHeaderDimensions(ihdr({ colourType: 1 }))).toBeUndefined();
    expect(readPngHeaderDimensions(ihdr({ colourType: 5 }))).toBeUndefined();
  });

  it('keeps every defined colour type readable', () => {
    for (const colourType of [0, 2, 3, 4, 6]) {
      expect(readPngHeaderDimensions(ihdr({ colourType }))).toEqual({
        width: 800,
        height: 600,
      });
    }
  });
});