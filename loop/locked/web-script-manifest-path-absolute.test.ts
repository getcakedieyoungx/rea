import { describe, it, expect } from 'vitest';

import { selectedWebScriptInputSchema } from '../../../src/domain/webScriptArtifacts.js';

describe('selectedWebScriptInputSchema manifest_path', () => {
  it('rejects a relative manifest path instead of passing it through', () => {
    // manifest_path is documented as an absolute export_web_scripts manifest
    // path, but the schema only applies localPathStringSchema (NUL-free,
    // non-empty). localPathStringSchema deliberately admits relative values,
    // so 'manifests/run.json' currently parses successfully even though the
    // caller contract says the path is absolute.
    expect(
      selectedWebScriptInputSchema.safeParse({
        manifest_path: 'manifests/run.json',
        script_index: 0,
      }).success,
    ).toBe(false);
    expect(
      selectedWebScriptInputSchema.safeParse({
        manifest_path: './export/manifest.json',
        script_index: 0,
      }).success,
    ).toBe(false);
  });

  it('still accepts an absolute path and still rejects a NUL byte', () => {
    expect(
      selectedWebScriptInputSchema.safeParse({
        manifest_path: '/tmp/export/manifest.json',
        script_index: 0,
      }).success,
    ).toBe(true);
    expect(
      selectedWebScriptInputSchema.safeParse({
        manifest_path: '/tmp/export/\0manifest.json',
        script_index: 0,
      }).success,
    ).toBe(false);
  });
});