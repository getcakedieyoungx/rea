import { mkdtemp, open, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { readBoundedFileBytes } from '../../../src/process/BoundedFileBytes.js';

describe('bounded file read against an admitted expected size', () => {
  it('reports overflow when the file is longer than the admitted size instead of truncating it', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'rea-bounded-bytes-'));
    const path = join(directory, 'grown.bin');
    await writeFile(path, Buffer.from('ABCDE'));
    const handle = await open(path, 'r');
    try {
      // 5 bytes on disk, 3 admitted, 10 allowed: the read must not silently
      // hand back a 3-byte prefix of a file that is not the admitted file.
      expect(await readBoundedFileBytes(handle, 10, undefined, 3)).toBeUndefined();
    } finally {
      await handle.close();
    }
  });

  it('still returns the complete file when it matches the admitted size', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'rea-bounded-bytes-'));
    const path = join(directory, 'exact.bin');
    await writeFile(path, Buffer.from('ABC'));
    const handle = await open(path, 'r');
    try {
      const bytes = await readBoundedFileBytes(handle, 10, undefined, 3);
      expect(bytes?.toString('utf8')).toBe('ABC');
    } finally {
      await handle.close();
    }
  });
});