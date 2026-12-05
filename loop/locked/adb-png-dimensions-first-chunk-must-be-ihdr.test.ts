import { describe, it, expect } from 'vitest';

import { parsePngDimensions } from '../../../src/adb/AdbShellOutput.js';

const pngHeader = (chunkType: number[], width: number, height: number): Uint8Array => {
  const bytes = new Uint8Array(24);
  // PNG signature.
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  // First chunk length: 13, as required for IHDR.
  bytes.set([0x00, 0x00, 0x00, 0x0d], 8);
  // First chunk type.
  bytes.set(chunkType, 12);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
};

const IHDR = [0x49, 0x48, 0x44, 0x52]; // "IHDR"
const IDAT = [0x49, 0x44, 0x41, 0x54]; // "IDAT"

describe('parsePngDimensions', () => {
  it('reports no dimensions when the first chunk is not IHDR', () => {
    expect(parsePngDimensions(pngHeader(IDAT, 640, 480))).toEqual({
      width: null,
      height: null,
    });
  });

  it('reads width and height from an IHDR first chunk', () => {
    expect(parsePngDimensions(pngHeader(IHDR, 640, 480))).toEqual({
      width: 640,
      height: 480,
    });
  });
});