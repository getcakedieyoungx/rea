import { describe, it, expect } from 'vitest';

import { parseGoModuleText } from '../../../src/go/GoModuleText.js';

describe('Go module records require a nonempty module version', () => {
  it('keeps a dep or mod record with an empty version as malformed input', () => {
    // Go writes `dep<TAB>path<TAB>version`; the version is part of the module
    // identity, and `(devel)` is spelled out when no published version exists.
    // An empty third field is therefore a truncated record, not a dependency
    // whose version is the empty string. The same parser already refuses an
    // empty module path, so an empty version must not be silently accepted
    // while the source is still reported as completely parsed.
    const dependencyLine = 'dep\texample.com/lib\t';
    const dependency = parseGoModuleText(`${dependencyLine}\n`);

    expect(dependency.dependencies).toEqual([]);
    expect(dependency.unparsed_lines).toEqual([dependencyLine]);
    expect(dependency.complete).toBe(false);

    const moduleLine = 'mod\texample.com/main\t';
    const main = parseGoModuleText(`${moduleLine}\n`);

    expect(main.main).toBeNull();
    expect(main.unparsed_lines).toEqual([moduleLine]);
    expect(main.complete).toBe(false);
  });

  it('still accepts records that spell out their version', () => {
    const result = parseGoModuleText(
      'path\texample.com/main\n' +
        'mod\texample.com/main\t(devel)\t\n' +
        'dep\texample.com/lib\tv1.0.0\th1:AAAA=\n',
    );

    expect(result.path).toBe('example.com/main');
    expect(result.main?.version).toBe('(devel)');
    expect(result.dependencies).toHaveLength(1);
    expect(result.dependencies[0]?.path).toBe('example.com/lib');
    expect(result.dependencies[0]?.version).toBe('v1.0.0');
    expect(result.unparsed_lines).toEqual([]);
    expect(result.complete).toBe(true);
  });
});