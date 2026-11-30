import { describe, it, expect } from 'vitest';

import { parseGoModuleText } from '../../../src/go/GoModuleText.js';

describe('Go module records with CRLF line endings', () => {
  it('does not carry the carriage return into recorded path, version and sum fields', () => {
    // Windows checkouts and pasted records use CRLF; the line terminator is
    // framing, it is not part of any declared field value.
    const text =
      'path\texample.com/tool\r\n' +
      'mod\texample.com/tool\tv1.2.3\r\n' +
      'dep\texample.com/lib\tv0.4.0\th1:abc123=\r\n';

    const parsed = parseGoModuleText(text);

    expect(parsed.path).toBe('example.com/tool');
    expect(parsed.main).toEqual({
      path: 'example.com/tool',
      version: 'v1.2.3',
      sum: null,
      replacement: null,
    });
    expect(parsed.dependencies).toEqual([
      {
        path: 'example.com/lib',
        version: 'v0.4.0',
        sum: 'h1:abc123=',
        replacement: null,
      },
    ]);
  });

  it('still reports CRLF records as fully parsed', () => {
    const parsed = parseGoModuleText(
      'path\texample.com/tool\r\nmod\texample.com/tool\tv1.2.3\r\n',
    );

    expect(parsed.complete).toBe(true);
    expect(parsed.unparsed_lines).toEqual([]);
    expect(parsed.unparsed_line_bytes_base64).toEqual([]);
  });
});