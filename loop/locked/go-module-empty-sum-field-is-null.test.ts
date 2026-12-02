import { describe, it, expect } from 'vitest';
import { parseGoModuleText } from '../../../src/go/GoModuleText.js';

describe('Go module metadata sum field', () => {
  it('reports an empty third field as a missing sum instead of an empty checksum', () => {
    const metadata = parseGoModuleText(
      'path\texample.com/main\n' +
        'mod\texample.com/main\t(devel)\t\n' +
        'dep\texample.com/dep\tv1.2.3\th1:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=\n',
    );

    expect(metadata.main?.path).toBe('example.com/main');
    expect(metadata.main?.version).toBe('(devel)');
    // Go writes `mod<TAB>path<TAB>version<TAB>` when it has no sum for the
    // module. That empty field means "no sum", not an empty checksum, so the
    // record must project `sum: null`.
    expect(metadata.main?.sum).toBeNull();
    expect(metadata.complete).toBe(true);

    // A record that does carry a sum still keeps it verbatim.
    expect(metadata.dependencies[0]?.sum).toBe(
      'h1:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
    );
  });
});