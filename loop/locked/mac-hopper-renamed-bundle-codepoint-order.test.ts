import { describe, it, expect } from 'vitest';
import { macHopperRenamedLauncherCandidates } from '../../../src/application/MacHopperPaths.js';

const homeDirectory = '/Users/tester';
const applicationRoot = '/Applications';

describe('Mac Hopper renamed bundle candidate ordering', () => {
  it('orders discovered bundle names with canonical code-point ordering', () => {
    // U+E000 (0xE000) sorts before U+1F600 (astral) in code-point order, but
    // after it in UTF-16 code-unit order, because the astral name starts with
    // the surrogate 0xD83D.
    const bmpName = 'Hopper \uE000.app';
    const astralName = 'Hopper \u{1F600}.app';

    const candidates = macHopperRenamedLauncherCandidates(
      homeDirectory,
      new Map([[applicationRoot, [astralName, bmpName]]]),
    );

    expect(candidates).toEqual([
      `${applicationRoot}/${bmpName}/Contents/MacOS/hopper`,
      `${applicationRoot}/${astralName}/Contents/MacOS/hopper`,
    ]);
  });

  it('keeps unique bundle names and still excludes the canonical bundle', () => {
    const first = 'Hopper Beta.app';
    const second = 'Hopper Alpha.app';

    const candidates = macHopperRenamedLauncherCandidates(
      homeDirectory,
      new Map([
        [
          applicationRoot,
          [first, second, first, 'Hopper Disassembler.app'],
        ],
      ]),
    );

    expect(candidates).toEqual([
      `${applicationRoot}/${second}/Contents/MacOS/hopper`,
      `${applicationRoot}/${first}/Contents/MacOS/hopper`,
    ]);
  });
});