import { describe, it, expect } from 'vitest';

import { webModuleTraceInputSchema } from '../../../src/domain/webModuleTrace.js';

// The advertised contract calls both inputs absolute local filesystem paths
// ("Absolute path to an export_web_scripts manifest", "Absolute local
// import-map JSON path; no fetch"), but the schema only applies
// localPathStringSchema (non-empty and NUL-free). Relative values therefore
// parse successfully here and are only rejected later inside
// WebModuleTraceService, so every other boundary consumer of the schema
// (CLI parsing, schema advertisement, direct schema validation) accepts paths
// the contract forbids.

const validTrace = {
  manifest_path: '/tmp/export/manifest.json',
  script_index: 0,
};

describe('webModuleTraceInputSchema path absoluteness', () => {
  it('rejects a relative manifest_path instead of passing it through', () => {
    expect(
      webModuleTraceInputSchema.safeParse({
        ...validTrace,
        manifest_path: 'export/manifest.json',
      }).success,
    ).toBe(false);
    expect(
      webModuleTraceInputSchema.safeParse({
        ...validTrace,
        manifest_path: './export/manifest.json',
      }).success,
    ).toBe(false);
  });

  it('rejects a relative import_map.path while still admitting absolute paths', () => {
    expect(
      webModuleTraceInputSchema.safeParse({
        ...validTrace,
        import_map: {
          path: 'maps/import-map.json',
          base_url: 'https://example.test/',
        },
      }).success,
    ).toBe(false);
    expect(
      webModuleTraceInputSchema.safeParse({
        ...validTrace,
        import_map: {
          path: './maps/import-map.json',
          base_url: 'https://example.test/',
        },
      }).success,
    ).toBe(false);

    expect(
      webModuleTraceInputSchema.safeParse({
        ...validTrace,
        import_map: {
          path: '/tmp/export/import-map.json',
          base_url: 'https://example.test/',
        },
      }).success,
    ).toBe(true);
    expect(
      webModuleTraceInputSchema.safeParse({
        ...validTrace,
        manifest_path: '/tmp/export/\0manifest.json',
      }).success,
    ).toBe(false);
  });
});