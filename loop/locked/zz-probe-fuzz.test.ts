import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import canonicalize from 'canonicalize';
import { digestCanonicalValue } from '../../../src/domain/canonicalDigest.js';
import { jsonParts, canonicalJsonParts } from '../../../src/domain/jsonSerialization.js';
import { compareUnicodeCodePoints } from '../../../src/domain/unicodeCodePointOrder.js';
import { offsetDateTimeInstantFromEpochMilliseconds } from '../../../src/domain/offsetDateTime.js';
import { normalizeKunaAddress } from '../../../src/kuna/KunaAddress.js';
import { adbHostFileName } from '../../../src/adb/AdbHostFileName.js';
import { parseAdbVersionOutput } from '../../../src/adb/AdbConfiguration.js';
import { parseRecordedTransportUrl } from '../../../src/domain/recordedTransportUrl.js';
import { stripQueryAndFragment, htmlUrlText, admitsCanonicalPathSyntax } from '../../../src/domain/artifactPathSyntax.js';
import { webSourceOffset } from '../../../src/domain/webSourcePosition.js';

const values: unknown[] = [
  null, true, false, 0, -0, 1, 1.5, NaN, Infinity, -Infinity, '',
  'a', 'é', '\ud800', '\udc00', '\ud83d\ude00', '\u2028',
  [], [1, 2], [[1], [2, [3]]], {}, { a: 1 },
  { b: 1, a: 2, A: 3, 'é': 4, '\ud83d\ude00': 5, '\uffff': 6 },
  { '10': 'x', '2': 'y' },
  [undefined, null, 1], { a: undefined, b: 1 },
  [-0, 0], [1e21], [1e-7], [1e-21], [Number.MAX_SAFE_INTEGER],
];

describe('probe', () => {
  it('digest vs canonicalize', () => {
    const bad: string[] = [];
    for (const v of values) {
      let expected: string | null = null;
      try {
        const enc = canonicalize(v as never);
        expected = enc === undefined ? null : createHash('sha256').update(enc).digest('hex');
      } catch (e) {
        expected = `THROW:${(e as Error).message}`;
      }
      let actual: string;
      try {
        actual = digestCanonicalValue(v);
      } catch (e) {
        actual = `THROW:${(e as Error).message}`;
      }
      if (expected !== actual) bad.push(`${JSON.stringify(v)} => exp ${expected} act ${actual}`);
    }
    console.log('DIGEST MISMATCHES', bad);
  });

  it('jsonParts vs JSON.stringify', () => {
    const bad: string[] = [];
    for (const v of values) {
      let expected: string;
      try { expected = JSON.stringify(v); } catch (e) { expected = `THROW:${(e as Error).message}`; }
      let actual: string;
      try { actual = [...jsonParts(v)].join(''); } catch (e) { actual = `THROW:${(e as Error).message}`; }
      if (expected !== actual) bad.push(`${JSON.stringify(v)} => exp ${expected} act ${actual}`);
    }
    console.log('JSONPARTS MISMATCHES', bad);
  });

  it('canonicalJsonParts vs canonicalize', () => {
    const bad: string[] = [];
    for (const v of values) {
      let expected: string;
      try { expected = String(canonicalize(v as never)); } catch (e) { expected = `THROW:${(e as Error).message}`; }
      let actual: string;
      try { actual = [...canonicalJsonParts(v)].join(''); } catch (e) { actual = `THROW:${(e as Error).message}`; }
      if (expected !== actual) bad.push(`${JSON.stringify(v)} => exp ${expected} act ${actual}`);
    }
    console.log('CANONPARTS MISMATCHES', bad);
  });

  it('codepoint compare', () => {
    const bad: string[] = [];
    const ref = (l: string, r: string) => {
      const a = [...l].map((c) => c.codePointAt(0)!);
      const b = [...r].map((c) => c.codePointAt(0)!);
      for (let i = 0; i < Math.min(a.length, b.length); i++) {
        if (a[i] !== b[i]) return a[i]! < b[i]! ? -1 : 1;
      }
      return a.length === b.length ? 0 : a.length < b.length ? -1 : 1;
    };
    const samples = ['', 'a', 'b', 'ab', 'a\u0000', '\u0000', '\uffff', '\ud83d\ude00', '\ud800', '\udc00', 'z', '\u0100'];
    for (const l of samples) for (const r of samples) {
      const e = ref(l, r); const a = compareUnicodeCodePoints(l, r);
      if (Math.sign(e) !== Math.sign(a)) bad.push(`${JSON.stringify(l)} vs ${JSON.stringify(r)}: exp ${e} act ${a}`);
    }
    console.log('CODEPOINT MISMATCHES', bad);
  });

  it('misc probes', () => {
    console.log('kuna', ['0x0', '0x00', '0xABCDEF', '0XABCDEF', '0x' + '0'.repeat(20) + '1', '0x' + '0'.repeat(17) + '1', '0x1g'].map((v) => [v, normalizeKunaAddress(v)]));
    console.log('adbname', ['/sdcard/a.txt', '/sdcard/CON', '/sdcard/CON .txt', '/sdcard/a. ', '/sdcard/..', '/sdcard/.', '/a\\b', '/aux.txt', '/COM1.txt', '/sdcard/a:b'].map((v) => [v, adbHostFileName(v, 'win32')]));
    console.log('adbver', ['Android Debug Bridge version 1.0.41\nVersion 35.0.0-11583707\nInstalled as /usr/bin/adb', 'Version 1.2.3 extra', 'Installed as  /x/adb  '].map((v) => [v, parseAdbVersionOutput(v)]));
    console.log('url', ['http://a/b?x#y', 'http://a/b#x?y', '//a/b?', 'http://a/b', 'HTTP://a/b', 'http://u:p@a/b', 'http://a', 'ftp://a/b'].map((v) => [v, parseRecordedTransportUrl(v, { includeQuery: true })]));
    console.log('path', ['a#b?c', 'a?b#c', '?#', 'https://x/y%2ez'].map((v) => [v, stripQueryAndFragment(v), admitsCanonicalPathSyntax(v)]));
    console.log('html', [' \ta\tb\n ', '\u0000a\u0000', 'a\u0001b'].map((v) => [v, htmlUrlText(v)]));
    console.log('wsrc', [['a\r\nb', 1, 1], ['a\r\nb', 2, 0], ['a\r\nb', 2, 1], ['a\n', 2, 0], ['a', 1, 1]].map(([t, l, c]) => [t, l, c, webSourceOffset(t as string, { line: l as number, column: c as number })]));
    console.log('epoch', [-1500, -1, 1.5, -0.5, 999, 1e-7, -1e-7].map((v) => [v, offsetDateTimeInstantFromEpochMilliseconds(v)]));
    expect(true).toBe(true);
  });
});
