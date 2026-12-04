import { describe, it, expect } from 'vitest';

import { readPngHeaderDimensions } from '../../../src/domain/pngHeader.js';

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

interface IhdrFields {
  readonly width?: number;
  readonly height?: number;
  readonly bitDepth?: number;
  readonly colourType?: number;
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
  bytes[26] = 0; // compression method
  bytes[27] = 0; // filter method
  bytes[28] = 0; // interlace method
  return bytes;
};

describe('PNG IHDR bit depth validation', () => {
  it('rejects bit depths the PNG specification does not define', () => {
    // Only 1, 2, 4, 8 and 16 are legal. The IHDR bit-depth byte (offset 24)
    // is never read, so all of these currently come back as real dimensions
    // instead of an unusable header.
    for (const bitDepth of [0, 3, 5, 7, 32, 255]) {
      expect(readPngHeaderDimensions(ihdr({ bitDepth }))).toBeUndefined();
    }
    // An undefined bit depth is invalid whatever the colour type is.
    expect(
      readPngHeaderDimensions(ihdr({ bitDepth: 3, colourType: 0 })),
    ).toBeUndefined();
    expect(
      readPngHeaderDimensions(ihdr({ bitDepth: 0, colourType: 2 })),
    ).toBeUndefined();
  });

  it('keeps every defined bit depth readable', () => {
    for (const bitDepth of [1, 2, 4, 8, 16]) {
      expect(readPngHeaderDimensions(ihdr({ bitDepth }))).toEqual({
        width: 800,
        height: 600,
      });
    }
  });
});