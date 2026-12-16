import { describe, it, expect } from 'vitest';
import { planWebScriptExport } from '../../../src/domain/webScriptExportPlan.js';

type Plans = Parameters<typeof planWebScriptExport>;
type Scripts = Plans[0];

const script = (url: string) => ({
  url,
  source: { kind: 'inline' },
  content: {
    state: 'available' as const,
    sha256: 'a'.repeat(64),
    bytes: new Uint8Array([1, 2, 3]),
    media_type: 'text/javascript',
    redacted: false,
    representation: 'original',
  },
});

const contentOf = (index: number, planned: ReturnType<typeof planWebScriptExport>) =>
  planned[index]?.record.content as unknown as Record<string, unknown>;

describe('planWebScriptExport: an isolated candidate does not occupy its path', () => {
  it('keeps a clean script on the url-path layout next to a same-path queried script', () => {
    const planned = planWebScriptExport([
      script('https://example.com/app.js?v=1'),
      script('https://example.com/app.js'),
    ] as unknown as Scripts);

    // The query-bearing script cannot select a canonical path, so it is isolated.
    expect(contentOf(0, planned)).toMatchObject({
      layout: 'isolated',
      layout_reason:
        'URL query, fragment, or credentials cannot select a canonical local module.',
    });

    // It never occupies `origins/.../app.js`; the clean script must keep url-path.
    // Current code registers the queried script's candidate path too, so this
    // script is marked conflicting and reported as
    // { layout: 'isolated', layout_reason: 'Captured paths collide by content version or file/directory prefix.' }
    expect(contentOf(1, planned)).toMatchObject({
      layout: 'url-path',
      layout_reason: null,
    });
  });
});