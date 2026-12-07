import { describe, it, expect } from 'vitest';

import {
  quoteWindowsBatchToken,
  WindowsBatchCommandError,
  windowsBatchCommand,
} from '../../../src/process/WindowsBatchCommand.js';

describe('cmd.exe batch token quoting', () => {
  it('rejects a token whose final character is a backslash', () => {
    // `"C:\tmp\"`: the closing quote is read as escaped, so the quoted region
    // never terminates and the following tokens join this one.
    expect(() => quoteWindowsBatchToken('C:\\tmp\\')).toThrow(
      WindowsBatchCommandError,
    );
    expect(() => quoteWindowsBatchToken('\\\\server\\share\\')).toThrow(
      WindowsBatchCommandError,
    );
    expect(() =>
      windowsBatchCommand({
        environment: {},
        batchPath: 'C:\\tools\\run.bat',
        arguments: ['--out', 'C:\\tmp\\'],
      }),
    ).toThrow(WindowsBatchCommandError);
  });

  it('still quotes ordinary tokens verbatim', () => {
    expect(quoteWindowsBatchToken('C:\\tmp')).toBe('"C:\\tmp"');
    expect(quoteWindowsBatchToken('--mode=fast')).toBe('"--mode=fast"');
    expect(() => quoteWindowsBatchToken('C:\\tmp')).not.toThrow();
  });
});