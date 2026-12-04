import { describe, it, expect } from 'vitest';
import { dosMzImageByteLength } from '../../../src/domain/dosMz.js';

const mzHeader = (pages: number, lastPageBytes: number): Buffer => {
  const bytes = Buffer.alloc(32);
  bytes.write('MZ', 0, 'latin1');
  bytes.writeUInt16LE(lastPageBytes, 2);
  bytes.writeUInt16LE(pages, 4);
  return bytes;
};

describe('DOS MZ final-page byte count', () => {
  it('accepts 512 as a full final page instead of calling the header corrupt', () => {
    // e_cblp is a 16-bit byte count for the last 512-byte page; a full page
    // may be spelled 0 or 512. 512 must yield (pages - 1) * 512 + 512.
    const extent = dosMzImageByteLength(mzHeader(2, 512));
    expect(extent.ok).toBe(true);
    if (!extent.ok) return;
    expect(extent.value).toBe(1024);
  });

  it('still treats 0 and 512 identically and rejects counts above a full page', () => {
    const zeroSpelling = dosMzImageByteLength(mzHeader(3, 0));
    const fullSpelling = dosMzImageByteLength(mzHeader(3, 512));
    expect(zeroSpelling.ok).toBe(true);
    expect(fullSpelling.ok).toBe(true);
    if (!zeroSpelling.ok || !fullSpelling.ok) return;
    expect(fullSpelling.value).toBe(zeroSpelling.value);
    expect(zeroSpelling.value).toBe(1536);
    expect(dosMzImageByteLength(mzHeader(3, 513)).ok).toBe(false);
  });
});