import { describe, it, expect } from 'vitest';

import { readPngHeaderDimensions } from '../../../src/domain/pngHeader.js';

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const ihdr = (bitDepth: number, colourType: number): Buffer => {
  const bytes = Buffer.alloc(33);
  PNG_SIGNATURE.copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write('IHDR', 12, 'latin1');
  bytes.writeUInt32BE(16, 16);
  bytes.writeUInt32BE(16, 20);
  bytes[24] = bitDepth;
  bytes[25] = colourType;
  bytes[26] = 0;
  bytes[27] = 0;
  bytes[28] = 0;
  return bytes;
};

describe('PNG IHDR colour type and bit depth compatibility', () => {
  it('rejects combinations the PNG specification does not allow', () => {
    // PNG defines the permitted bit depths per colour type:
    //   0 grayscale: 1,2,4,8,16 | 2 truecolour: 8,16 | 3 indexed: 1,2,4,8
    //   4 grayscale+alpha: 8,16 | 6 truecolour+alpha: 8,16
    // Each of these pairs is currently accepted and reports dimensions.
    expect(readPngHeaderDimensions(ihdr(16, 3))).toBeUndefined();
    expect(readPngHeaderDimensions(ihdr(4, 4))).toBeUndefined();
    expect(readPngHeaderDimensions(ihdr(4, 2))).toBeUndefined();
    expect(readPngHeaderDimensions(ihdr(1, 6))).toBeUndefined();
  });

  it('keeps every valid colour type and bit depth pair readable', () => {
    const valid: readonly (readonly [number, number])[] = [
      [1, 0],
      [2, 0],
      [4, 0],
      [8, 0],
      [16, 0],
      [8, 2],
      [16, 2],
      [1, 3],
      [2, 3],
      [4, 3],
      [8, 3],
      [8, 4],
      [16, 4],
      [8, 6],
      [16, 6],
    ];
    for (const [bitDepth, colourType] of valid) {
      expect(readPngHeaderDimensions(ihdr(bitDepth, colourType))).toEqual({
        width: 16,
        height: 16,
      });
    }
  });
});
