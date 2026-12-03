import { describe, it, expect } from 'vitest';
import { readPngHeaderDimensions } from '../../../src/domain/pngHeader.js';

// Minimal screenshot-style PNG prefix: signature + IHDR chunk header + 13 bytes
// of IHDR data. The parser reads only this prefix, so the CRC bytes stay zero.
const pngHeader = (interlace: number): Buffer => {
  const bytes = Buffer.alloc(33);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write('IHDR', 12, 'latin1');
  bytes.writeUInt32BE(1, 16); // width
  bytes.writeUInt32BE(1, 20); // height
  bytes[24] = 8; // bit depth
  bytes[25] = 6; // colour type: RGBA
  bytes[26] = 0; // compression method
  bytes[27] = 0; // filter method
  bytes[28] = interlace;
  return bytes;
};

describe('PNG IHDR interlace method', () => {
  it('does not report dimensions from an IHDR whose interlace method is not 0 or 1', () => {
    // ISO/IEC 15948 §11.2.2 assigns only 0 (none) and 1 (Adam7) to the
    // interlace method. A header declaring 2 describes no decodable image, so
    // no dimensions may be claimed from it.
    expect(readPngHeaderDimensions(pngHeader(2))).toBeUndefined();
  });

  it('still reads dimensions from the two defined interlace methods', () => {
    expect(readPngHeaderDimensions(pngHeader(0))).toEqual({ width: 1, height: 1 });
    expect(readPngHeaderDimensions(pngHeader(1))).toEqual({ width: 1, height: 1 });
  });
});