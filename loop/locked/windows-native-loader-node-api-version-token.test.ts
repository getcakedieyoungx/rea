import { describe, it, expect } from 'vitest';

import { loadWindowsNativeAuthority } from '../../../src/windows/WindowsNativeLoader.js';

// process.versions.napi is a plain decimal integer string ("8", "9"). The
// loader currently converts it with Number(), so any token JavaScript coerces
// to an integer (hex, exponent, decimal point, surrounding whitespace) passes
// the Node-API >= 8 host gate and the loader moves on to reading packaged
// files that the host gate was supposed to short-circuit.
const host = (nodeApiVersion: string | undefined) => ({
  platform: 'win32' as const,
  architecture: 'x64',
  nodeApiVersion,
  packageVersion: '6.7.0',
  readManifest: (): unknown => {
    throw new Error('manifest probe reached');
  },
  readArtifact: (): Buffer => {
    throw new Error('artifact probe reached');
  },
  loadArtifact: (): unknown => {
    throw new Error('binding probe reached');
  },
});

describe('Windows native authority Node-API version token', () => {
  it('rejects version tokens that only a numeric coercion would accept', () => {
    // Number('0x8') === Number(' 8 ') === Number('8e0') === Number('8.0') === 8,
    // so all four slip past `Number.isSafeInteger` + `< 8` today and the loader
    // throws the manifest sentinel instead of reporting a host-stage refusal.
    for (const version of ['0x8', ' 8 ', '8e0', '8.0']) {
      expect(loadWindowsNativeAuthority(host(version))).toMatchObject({
        available: false,
        failureStage: 'host',
      });
    }
  });

  it('still accepts the canonical decimal Node-API version', () => {
    // A real "8" must keep reaching the packaged-artifact stage.
    expect(() => loadWindowsNativeAuthority(host('8'))).toThrow(
      /manifest probe reached/,
    );
  });
});