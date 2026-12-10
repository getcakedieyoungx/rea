import { describe, expect, it } from 'vitest';

import { htmlArtifactReferences } from '../../../src/domain/javascript/htmlArtifactReferences.js';

describe('HTML inline script type attribute MIME essence', () => {
  it('treats a parameterized JavaScript MIME type as classic inline JavaScript', () => {
    // A type attribute is a MIME type string, not a bare essence: HTML's
    // "prepare the script element" compares the essence, so a `charset`
    // parameter must not disqualify `text/javascript`.
    const { inlineScripts, inlineScriptCount } = htmlArtifactReferences(
      '<script type="text/javascript; charset=utf-8">const a = 1;</script>',
    );
    expect(inlineScriptCount).toBe(1);
    expect(inlineScripts[0]?.scriptType).toBe('classic');
  });

  it('still keeps a parameterized non-JavaScript type inert and a bare script classic', () => {
    expect(
      htmlArtifactReferences('<script>let a = 1;</script>').inlineScripts[0]
        ?.scriptType,
    ).toBe('classic');
    expect(
      htmlArtifactReferences(
        '<script type="text/template; charset=utf-8">x</script>',
      ).inlineScriptCount,
    ).toBe(0);
  });
});