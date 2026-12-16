import { describe, it, expect } from 'vitest';

import { planWebScriptExport } from '../../../src/domain/webScriptExportPlan.js';
import type { CapturedWebScript } from '../../../src/domain/webScriptExport.js';

const captured = (url: string): CapturedWebScript => ({
  source: {
    kind: 'page-script',
    script_key: 'script-1',
    frame_id: null,
    is_module: false,
    language: 'javascript',
    source_map_url: null,
  },
  url,
  content: {
    state: 'captured',
    bytes: Buffer.from('console.log(1);'),
    sha256: '0'.repeat(64),
    media_type: 'text/javascript',
    redacted: false,
    representation: 'debugger-source-utf8',
  },
});

describe('web script export path planning', () => {
  it('does not use a URL path with dot segments as a portable local module path', () => {
    const [planned] = planWebScriptExport([
      captured('https://example.test/a/../b.js'),
    ]);

    expect(planned?.record.content.state).toBe('exported');
    if (planned?.record.content.state !== 'exported') return;
    expect(planned.record.content.layout).toBe('isolated');
    expect(planned.record.content.layout_reason).not.toBeNull();
  });

  it('still plans an ordinary portable path in the URL layout', () => {
    const [planned] = planWebScriptExport([
      captured('https://example.test/assets/app.js'),
    ]);

    expect(planned?.record.content.state).toBe('exported');
    if (planned?.record.content.state !== 'exported') return;
    expect(planned.record.content.layout).toBe('url-path');
    expect(planned.record.content.relative_path).toContain('/assets/app.js');
  });
});