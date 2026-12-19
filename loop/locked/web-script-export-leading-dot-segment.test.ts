import { describe, it, expect } from 'vitest';

import { planWebScriptExport } from '../../../src/domain/webScriptExportPlan.js';
import type { CapturedWebScript } from '../../../src/domain/webScriptExport.js';

const captured = (url: string): CapturedWebScript =>
  ({
    source: 'script',
    url,
    content: {
      state: 'captured',
      sha256: 'a'.repeat(64),
      bytes: Buffer.from('console.log(1);'),
      media_type: 'text/javascript',
      redacted: false,
      representation: 'utf-8',
    },
  }) as unknown as CapturedWebScript;

describe('web script export URL layout portability', () => {
  it('isolates a source whose URL path segment begins with a dot', () => {
    const [planned] = planWebScriptExport([
      captured('https://example.com/assets/.hidden.js'),
    ]);

    // A leading-dot segment is a hidden/non-portable file name, so the export
    // must fall back to the isolated layout instead of a url-path layout.
    const record = planned?.record;
    expect(record?.content.state).toBe('exported');
    if (record?.content.state !== 'exported') return;
    expect(record.content.layout).toBe('isolated');
    expect(record.content.layout_reason).not.toBeNull();
    expect(record.content.relative_path.startsWith('isolated/')).toBe(true);
  });

  it('still maps ordinary portable module paths to url-path layout', () => {
    const [planned] = planWebScriptExport([
      captured('https://example.com/assets/app.js'),
    ]);
    const record = planned?.record;
    expect(record?.content.state).toBe('exported');
    if (record?.content.state !== 'exported') return;
    expect(record.content.layout).toBe('url-path');
    expect(record.content.layout_reason).toBeNull();
  });
});