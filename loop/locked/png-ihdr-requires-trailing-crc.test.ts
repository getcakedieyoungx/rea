import { describe, it, expect } from 'vitest';

import { readPngHeaderDimensions } from '../../../src/domain/pngHeader.js';

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

/** Signature + IHDR length/type + width/height, truncated at `totalBytes`. */
const truncatedPngHeader = (
  width: number,
  height: number,
  totalBytes: number,
): Buffer => {
  const header = Buffer.alloc(totalBytes);
  PNG_SIGNATURE.copy(header, 0);
  header.writeUInt32BE(13, 8);
  Buffer.from('IHDR').copy(header, 12);
  header.writeUInt32BE(width, 16);
  header.writeUInt32BE(height, 20);
  return header;
};

describe('readPngHeaderDimensions IHDR chunk completeness', () => {
  it('rejects a header that stops before the IHDR CRC, even when width and height bytes are present', () => {
    // A PNG IHDR chunk is 13 data bytes followed by a 4-byte CRC, so the
    // shortest byte-faithful header is signature(8)+length(4)+type(4)+13+4.
    // A header cut off at 24..28 bytes carries the width and height fields but
    // no CRC, so it is a truncated chunk and must not yield dimensions.
    expect(readPngHeaderDimensions(truncatedPngHeader(16, 8, 24))).toBeUndefined();
    expect(readPngHeaderDimensions(truncatedPngHeader(16, 8, 28))).toBeUndefined();
  });

  it('still reports dimensions for a complete IHDR chunk with its CRC', () => {
    expect(readPngHeaderDimensions(truncatedPngHeader(1920, 1080, 29))).toEqual({
      width: 1920,
      height: 1080,
    });
    expect(readPngHeaderDimensions(truncatedPngHeader(1920, 1080, 33))).toEqual({
      width: 1920,
      height: 1080,
    });
  });
});