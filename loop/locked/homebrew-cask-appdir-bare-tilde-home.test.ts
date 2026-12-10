import { describe, it, expect } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { installedCaskAppdir } from '../../../src/application/homebrew.js';

const receipt = async (appdir: string): Promise<{
  caskroom: string;
  home: string;
  token: string;
}> => {
  const root = await mkdtemp(join(tmpdir(), 'rea-cask-'));
  const caskroom = join(root, 'Caskroom');
  const home = join(root, 'home');
  const token = 'sometool';
  await mkdir(join(caskroom, token, '.metadata'), { recursive: true });
  await writeFile(
    join(caskroom, token, '.metadata', 'config.json'),
    JSON.stringify({ explicit: { appdir } }),
    'utf8',
  );
  return { caskroom, home, token };
};

describe('installedCaskAppdir tilde expansion', () => {
  it('expands a bare "~" appdir to the home directory instead of returning the literal tilde', async () => {
    const { caskroom, home, token } = await receipt('~');
    try {
      expect(await installedCaskAppdir(caskroom, token, home)).toBe(home);
    } finally {
      await rm(join(home, '..'), { recursive: true, force: true });
    }
  });

  it('still expands a "~/..." appdir under the home directory', async () => {
    const { caskroom, home, token } = await receipt('~/Applications');
    try {
      expect(await installedCaskAppdir(caskroom, token, home)).toBe(
        join(home, 'Applications'),
      );
    } finally {
      await rm(join(home, '..'), { recursive: true, force: true });
    }
  });
});