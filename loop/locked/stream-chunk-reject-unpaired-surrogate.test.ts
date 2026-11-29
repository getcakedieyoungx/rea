import { describe, it, expect } from 'vitest';
import { streamChunkToBuffer } from '../../../src/artifacts/StreamBytes.js';

describe('streamChunkToBuffer string chunk decoding', () => {
  it('rejects a string chunk whose text cannot round-trip to bytes', () => {
    expect(() => streamChunkToBuffer('\uD800')).toThrow(TypeError);
    expect(() => streamChunkToBuffer('\uDC00')).toThrow(TypeError);
    expect(() => streamChunkToBuffer('ok\uD83D')).toThrow(TypeError);
  });

  it('keeps well-formed text and byte chunks unchanged', () => {
    expect(streamChunkToBuffer('\u{1F600}')).toEqual(
      Buffer.from([0xf0, 0x9f, 0x98, 0x80]),
    );
    expect(streamChunkToBuffer('abc')).toEqual(Buffer.from('abc', 'utf8'));
    const bytes = Buffer.from([0x00, 0xff]);
    expect(streamChunkToBuffer(bytes)).toBe(bytes);
  });
});