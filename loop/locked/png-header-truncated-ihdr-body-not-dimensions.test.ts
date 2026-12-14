import { describe, expect, it } from "vitest";

import { readPngHeaderDimensions } from "../../../src/domain/pngHeader.js";

/** Signature + IHDR length/type, then `bodyBytes` bytes of IHDR body. */
const pngHeader = (width: number, height: number, bodyBytes: number): Buffer => {
  const header = Buffer.alloc(16 + bodyBytes);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(header, 0);
  header.writeUInt32BE(13, 8);
  header.write("IHDR", 12, "latin1");
  header.writeUInt32BE(width, 16);
  header.writeUInt32BE(height, 20);
  return header;
};

describe("readPngHeaderDimensions IHDR body completeness", () => {
  it("rejects an IHDR whose declared 13-byte body is truncated", () => {
    // 8 signature + 4 length + 4 type + only 8 of the 13 declared body bytes.
    const truncated = pngHeader(1, 1, 8);
    expect(truncated.byteLength).toBe(24);

    expect(readPngHeaderDimensions(truncated)).toBeUndefined();
  });

  it("still reads dimensions from a complete IHDR chunk", () => {
    // 13-byte body plus its 4-byte CRC.
    expect(readPngHeaderDimensions(pngHeader(1920, 1080, 17))).toEqual({
      width: 1920,
      height: 1080,
    });
  });
});