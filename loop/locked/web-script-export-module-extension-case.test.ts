import { describe, it, expect } from 'vitest';

import { planWebScriptExport } from '../../../src/domain/webScriptExportPlan.js';

type Source = Parameters<typeof planWebScriptExport>[0];

interface ExportedContent {
  readonly state?: string;
  readonly layout?: string;
  readonly relative_path?: string;
  readonly layout_reason?: string | null;
}

// Only the fields planWebScriptExport reads at runtime are populated; the cast
// keeps the check independent of the full CapturedWebScript type.
const capturedScript = (url: string): unknown => ({
  source: { kind: 'network', url },
  url,
  content: {
    state: 'available',
    sha256: 'a'.repeat(64),
    bytes: new Uint8Array([0x63, 0x6f, 0x6e, 0x73, 0x6f]),
    media_type: 'text/javascript',
    redacted: false,
    representation: 'utf8',
  },
});

const planExport = (urls: readonly string[]): ExportedContent[] =>
  planWebScriptExport(
    urls.map(capturedScript) as unknown as Source,
  ).map((planned) => planned.record.content as ExportedContent);

describe('web script export plan: module extension casing', () => {
  it('keeps the portable origin layout for an uppercase JavaScript extension', () => {
    const [record] = planExport(['https://cdn.example.com/bundle/APP.JS']);
    // The module's own contract is "an ordinary portable JavaScript module
    // path": the captured path is entirely portable, so the only thing that
    // decides the layout must be the extension. The current test
    // /\.(?:js|mjs|cjs)$/u is case-sensitive, so "APP.JS" is rejected, the
    // candidate becomes undefined, and the record is isolated. Fails today
    // with: expected 'isolated' to be 'url-path'.
    expect(record?.state).toBe('exported');
    expect(record?.layout).toBe('url-path');
    expect(record?.relative_path).toMatch(/^origins\/[0-9a-f]{64}\/bundle\/APP\.JS$/u);
  });

  it('leaves lowercase extensions and non-portable paths on their current plans', () => {
    const [lowercase] = planExport(['https://cdn.example.com/bundle/app.js']);
    expect(lowercase?.layout).toBe('url-path');
    expect(lowercase?.relative_path).toMatch(
      /^origins\/[0-9a-f]{64}\/bundle\/app\.js$/u,
    );

    // A path segment Windows cannot hold stays isolated: case folding the
    // extension must not loosen any other portability rule.
    const [reserved] = planExport(['https://cdn.example.com/nul/app.js']);
    expect(reserved?.layout).toBe('isolated');
    expect(reserved?.layout_reason).not.toBeNull();
  });
});