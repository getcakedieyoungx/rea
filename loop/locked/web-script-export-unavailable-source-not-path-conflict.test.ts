import { describe, it, expect } from 'vitest';

import {
  planWebScriptExport,
  type CapturedWebScript,
} from '../../../src/domain/webScriptExportPlan.js';

const SHA256 = 'a'.repeat(64);

const source = {
  kind: 'page-script',
  script_key: 'frame-1',
  frame_id: null,
  is_module: null,
  language: null,
  source_map_url: null,
} as const;

describe('web script export plan unavailable source layout', () => {
  it('does not isolate a captured script because an unavailable source shares its URL', () => {
    const scripts: readonly CapturedWebScript[] = [
      {
        source,
        url: 'https://example.com/assets/app.js',
        content: {
          state: 'unavailable',
          reason: 'not-retained',
          message: 'Body was not retained.',
        },
      },
      {
        source,
        url: 'https://example.com/assets/app.js',
        content: {
          state: 'captured',
          bytes: Buffer.from('console.log(1);', 'utf8'),
          sha256: SHA256,
          media_type: 'text/javascript',
          redacted: false,
          representation: 'debugger-source-utf8',
        },
      },
    ];

    const planned = planWebScriptExport(scripts);

    expect(planned[0]?.record.content.state).toBe('unavailable');
    // An unavailable source writes no file, so it cannot collide with the
    // captured script that owns the canonical URL path.
    const captured = planned[1]?.record.content;
    expect(captured?.state).toBe('exported');
    if (captured?.state !== 'exported') return;
    expect(captured.layout).toBe('url-path');
    expect(captured.layout_reason).toBeNull();
    expect(captured.relative_path.startsWith('origins/')).toBe(true);
  });
});