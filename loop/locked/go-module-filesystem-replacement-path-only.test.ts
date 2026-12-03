import { describe, it, expect } from 'vitest';
import { parseGoModuleText } from '../../../src/go/GoModuleText.js';

// `go version -m` prints a workspace/filesystem `replace` directive as a single
// field: `=>\t./vendor/lib` (no version, no sum). Only module-path replacements
// carry `path version [sum]`.
const recordWithReplacement = (replacement: string) =>
  parseGoModuleText(
    [
      'path\texample.com/app',
      '',
      'mod\texample.com/app\t(devel)\t',
      '',
      'dep\texample.com/lib\tv1.2.3\th1:AAAA=',
      `=>\t${replacement}`,
      '',
    ].join('\n'),
  );

describe('Go module record with a filesystem replacement', () => {
  it('attaches a path-only replacement to the preceding dependency', () => {
    const parsed = recordWithReplacement('./vendor/lib');

    expect(parsed.dependencies.map((item) => item.replacement?.path)).toEqual([
      './vendor/lib',
    ]);
  });

  it('does not count the replacement line as unparsed input', () => {
    const parsed = recordWithReplacement('./vendor/lib');

    expect(parsed.unparsed_lines).toEqual([]);
    expect(parsed.complete).toBe(true);
  });
});