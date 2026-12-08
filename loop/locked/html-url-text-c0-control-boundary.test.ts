import { describe, expect, it } from 'vitest';

import { htmlUrlText } from '../../../src/domain/artifactPathSyntax.js';

// WHATWG URL / HTML: an HTML URL attribute strips surrounding ASCII
// whitespace (TAB 0x09, LF 0x0A, FF 0x0C, CR 0x0D, SPACE 0x20), and the URL
// parser then removes TAB, LF and CR everywhere. Control characters outside
// that ASCII-whitespace set (NUL, VT 0x0B, SOH 0x01, …) are NOT trimmed: they
// are stripped only where the URL parser strips C0 controls, i.e. at the
// edges — but only the ASCII whitespace subset of them is HTML whitespace.
describe('htmlUrlText control-character boundaries', () => {
  it('retains non-ASCII-whitespace C0 controls instead of trimming them', () => {
    // NUL (0x00) is a URL-parser C0 control but not HTML ASCII whitespace, so
    // a literal NUL inside the attribute must survive framing.
    expect(htmlUrlText('\u0000a\u0000')).toBe('\u0000a\u0000');

    // Vertical tab (0x0B) is likewise C0 but not ASCII whitespace.
    expect(htmlUrlText('\u000bx')).toBe('\u000bx');
    expect(htmlUrlText('y\u000b')).toBe('y\u000b');

    // SOH (0x01) at the boundary is payload, not padding.
    expect(htmlUrlText('\u0001https://example.test/\u0001')).toBe(
      '\u0001https://example.test/\u0001',
    );
  });

  it('still strips real ASCII whitespace and removes TAB/LF/CR everywhere', () => {
    expect(htmlUrlText('  https://example.test/a  ')).toBe(
      'https://example.test/a',
    );
    expect(htmlUrlText('\t\nhttps://example.test/b\r\n')).toBe(
      'https://example.test/b',
    );
    // Interleaved TAB/LF/CR is removed even in the middle of the value.
    expect(htmlUrlText('https://exam\tple.te\nst/c\r')).toBe(
      'https://example.test/c',
    );
    // Form feed is ASCII whitespace: trimmed at the edges, kept inside.
    expect(htmlUrlText('\fhttps://example.test/d\f')).toBe(
      'https://example.test/d',
    );
    expect(htmlUrlText('https://exam\fple.test/e')).toBe(
      'https://exam\fple.test/e',
    );
  });
});