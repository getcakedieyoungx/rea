import { describe, it, expect } from 'vitest';
import {
  quoteWindowsBatchToken,
  WindowsBatchCommandError,
} from '../../../src/process/WindowsBatchCommand.js';

describe('quoteWindowsBatchToken caret metacharacter', () => {
  it('rejects a caret that cmd.exe would interpret as an escape', () => {
    expect(() => quoteWindowsBatchToken('a^b')).toThrow(WindowsBatchCommandError);
  });

  it('still quotes an ordinary safe token', () => {
    expect(quoteWindowsBatchToken('plain-token')).toBe('"plain-token"');
  });
});