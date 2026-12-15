import { describe, it, expect } from 'vitest';
import { parseDosMzHeader } from '../../../src/domain/dosMz.js';

const mz = (): Buffer => {
  const bytes = Buffer.alloc(512);
  bytes.write('MZ', 0, 'ascii');
  bytes.writeUInt16LE(0, 2);
  bytes.writeUInt16LE(1, 4);
  bytes.writeUInt16LE(2, 8);
  bytes.writeUInt16LE(28, 24);
  bytes.writeUInt32LE(0, 60);
  return bytes;
};

describe('DOS MZ segment:offset wrap', () => {
  it('accepts a wrapped entry CS:IP FFF0:0100 as the module first byte', () => {
    const bytes = mz();
    bytes.writeUInt16LE(0x0100, 20);
    bytes.writeUInt16LE(0xfff0, 22);

    expect(parseDosMzHeader(bytes)).toMatchObject({
      ok: true,
      value: { entrySegment: 0xfff0, entryOffset: 0x0100 },
    });
  });

  it('rejects a wrapped entry that still falls outside the module', () => {
    const bytes = mz();
    bytes.writeUInt16LE(0x00ff, 20);
    bytes.writeUInt16LE(0xfff0, 22);

    expect(parseDosMzHeader(bytes)).toEqual({
      ok: false,
      error: 'DOS MZ entry point lies outside its initialized load module',
    });
  });
});