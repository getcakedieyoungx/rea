import { describe, it, expect } from 'vitest';

import { analyzeJavaScriptJsonModule } from '../../../src/application/javascript/JavaScriptJsonModules.js';

type JsonModuleInput = Parameters<typeof analyzeJavaScriptJsonModule>[0];

const includedFile = (text: string): JsonModuleInput =>
  ({
    path: 'app/module.json',
    sha256: 'a'.repeat(64),
    text: { included: true, value: text },
  }) as unknown as JsonModuleInput;

describe('analyzeJavaScriptJsonModule: unparseable module key inventory', () => {
  it('does not claim a complete top-level key set when the text is not JSON', () => {
    const result = analyzeJavaScriptJsonModule(includedFile('{ "alpha": 1, '));

    // The text was available and was read, so the failure is a parse failure,
    // not a missing-text limitation.
    expect(result.status).toBe('invalid');
    expect(result.top_level_keys).toEqual([]);

    // `omitted_top_level_keys` counts keys the projection dropped from an
    // established key set. When JSON.parse fails no key set was ever
    // established, so the honest answer is "unknown" (null), which is exactly
    // what the sibling `unavailable` branch already returns. Returning 0 here
    // asserts that the observed top-level key set is complete, which is false.
    expect(result.omitted_top_level_keys).toBeNull();
  });

  it('still reports an exact zero for a parsed object module', () => {
    const result = analyzeJavaScriptJsonModule(
      includedFile('{"beta": 2, "alpha": 1}'),
    );

    expect(result.status).toBe('included');
    expect(result.top_level_keys).toEqual(['alpha', 'beta']);
    expect(result.omitted_top_level_keys).toBe(0);
    expect(result.limitation).toBeNull();
  });
});