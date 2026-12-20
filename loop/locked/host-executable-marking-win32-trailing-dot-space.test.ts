import { describe, it, expect } from 'vitest';
import { hostExecutableMarking } from '../../../src/artifacts/hostExecutableMarking.js';

const file = { isFile: () => true, mode: 0o644 };

describe('Windows executable marking tolerates trailing dot and space', () => {
  it('marks a launchable extension followed by trailing dots or spaces as executable', () => {
    expect(hostExecutableMarking('C:\\tools\\run.exe.', file, 'win32')).toBe(true);
    expect(hostExecutableMarking('C:\\tools\\run.bat ', file, 'win32')).toBe(true);
    expect(hostExecutableMarking('C:\\tools\\run.cmd. ', file, 'win32')).toBe(true);
  });

  it('still marks ordinary Windows launchable files and rejects others', () => {
    expect(hostExecutableMarking('C:\\tools\\run.exe', file, 'win32')).toBe(true);
    expect(hostExecutableMarking('C:\\tools\\notes.txt', file, 'win32')).toBe(false);
    expect(hostExecutableMarking('C:\\tools\\run.exe.', { isFile: () => false, mode: 0o644 }, 'win32')).toBe(false);
  });
});