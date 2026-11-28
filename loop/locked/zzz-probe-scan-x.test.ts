import { describe, it } from 'vitest';

import { parseRecordedTransportUrl } from '../../../src/domain/recordedTransportUrl.js';
import { htmlUrlText, stripQueryAndFragment, hasScheme, looksExternal } from '../../../src/domain/artifactPathSyntax.js';
import { addressCoordinate } from '../../../src/domain/native/addressCoordinate.js';
import { compactStringIdentityKey } from '../../../src/domain/compactStringIdentity.js';
import { isPathWithinRoot } from '../../../src/domain/localPath.js';
import { classifyAndroidStringsTable, androidLocaleDirectorySuffix } from '../../../src/domain/apktool/apktoolResourceAnalysis.js';
import { machoCpuSubtypeBase } from '../../../src/domain/apple/machoCpuIdentity.js';
import { decodePeMachine, peOptionalHeaderMagic } from '../../../src/domain/peMachine.js';
import { parsePlistIntegerLiteral, parsePlistNonFiniteRealLiteral } from '../../../src/domain/apple/plistNumbers.js';
import { supportsNodeVersion, javaScriptRuntime } from '../../../src/domain/runtimeVersion.js';
import { parseOffsetDateTimeInstant, compareOffsetDateTimeInstants } from '../../../src/domain/offsetDateTime.js';
import { expandPrefix, directoryOf, joinPath } from '../../../src/domain/apple/dyldPaths.js';
import { normalizeJoinedLogicalPath, logicalPathEscapesRoot } from '../../../src/domain/artifactIdentity.js';
import { webSourceOffset } from '../../../src/domain/webSourcePosition.js';
import { moduleResolutionModeForJavaScriptReference } from '../../../src/domain/javascript/javascriptModuleResolutionMode.js';
import { normalizeKunaAddress, compareKunaAddresses } from '../../../src/kuna/KunaAddress.js';
import { compareUnicodeCodePoints } from '../../../src/domain/unicodeCodePointOrder.js';

const log = (label: string, value: unknown): void => {
  console.log(label, JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? `${v}n` : v)));
};

describe('probe', () => {
  it('prints', () => {
    log('rt-url-1', parseRecordedTransportUrl('https://u:p@h/a/../b?q=1#f', { includeQuery: true }));
    log('rt-url-2', parseRecordedTransportUrl('//host/path'));
    log('rt-url-3', parseRecordedTransportUrl('http://host\\path'));
    log('rt-url-4', parseRecordedTransportUrl('  https://host/a'));
    log('rt-url-5', parseRecordedTransportUrl('mailto:a@b'));
    log('strip', [stripQueryAndFragment('a?b#c'), stripQueryAndFragment('#x?y'), stripQueryAndFragment('?')]);
    log('html', [htmlUrlText(' \t<a href\n=x> '), htmlUrlText('\u0000abc\u001f')]);
    log('scheme', [hasScheme('C:/x'), looksExternal('//h/a')]);
    log('addr', [addressCoordinate('0x10'), addressCoordinate('a:0x10'), addressCoordinate(':0x10'), addressCoordinate('A:0x10')]);
    log('compact', [compactStringIdentityKey('short'), compactStringIdentityKey('value-sha256:x'.repeat(1))]);
    log('within', [isPathWithinRoot('/a/b', '/a/b'), isPathWithinRoot('/a/b', '/a/bc'), isPathWithinRoot('/a/b/', '/a/b/c')]);
    log('locale', [
      classifyAndroidStringsTable('pt-rBR'),
      classifyAndroidStringsTable('pt-BR'),
      classifyAndroidStringsTable('car'),
      classifyAndroidStringsTable('hdr'),
      classifyAndroidStringsTable('night'),
      androidLocaleDirectorySuffix('b+zh+Hans+CN'),
      androidLocaleDirectorySuffix('es-419'),
    ]);
    log('cpu', [machoCpuSubtypeBase(0x80000002), machoCpuSubtypeBase(-1)]);
    log('pe', [decodePeMachine(0x8664), decodePeMachine(0xfd1d), decodePeMachine(0x1c4), peOptionalHeaderMagic('arm64')]);
    log('plistint', [
      parsePlistIntegerLiteral('0x1f'),
      parsePlistIntegerLiteral('-0x10'),
      parsePlistIntegerLiteral('+5'),
      parsePlistIntegerLiteral(' 42 '),
      parsePlistIntegerLiteral('1_0'),
    ]);
    log('plistreal', ['nan', 'INFINITY', '-inf', 'infinity ', 'InFiNiTy'].map(parsePlistNonFiniteRealLiteral));
    log('node', [supportsNodeVersion('22.19.0'), supportsNodeVersion('22.18.9'), javaScriptRuntime({ node: '24.0.0' })]);
    log('odt', [
      parseOffsetDateTimeInstant('2026-10-09T04:00:00.123Z'),
      parseOffsetDateTimeInstant('1969-12-31T23:59:59.5Z'),
      parseOffsetDateTimeInstant('2026-10-09T04:00Z'),
  ]);
    log('cmp', compareOffsetDateTimeInstants({ epochSecond: 0, fraction: '5' }, { epochSecond: 0, fraction: '50' }));
    log('dyld', [expandPrefix('@loader_path/../lib', { ownerDirectory: 'a/b', executable: null }), directoryOf('a'), joinPath('', 'x'), expandPrefix('/abs', { ownerDirectory: '', executable: null })]);
    log('logical', [normalizeJoinedLogicalPath('./a/./b'), normalizeJoinedLogicalPath('a/../../b'), logicalPathEscapesRoot('/x')]);
    log('wsrc', [webSourceOffset('one\r\ntwo', { line: 2, column: 0 }), webSourceOffset('a\u2028b', { line: 2, column: 0 })]);
    log('mode', [
      moduleResolutionModeForJavaScriptReference('a.cjs', 'static-import'),
      moduleResolutionModeForJavaScriptReference('a.js', 'require'),
      moduleResolutionModeForJavaScriptReference('a.JS', 'static-import'),
    ]);
    log('kuna', [normalizeKunaAddress('0X1F'), normalizeKunaAddress('0x0000000000000000001'), compareKunaAddresses('0x10', '0x9')]);
    log('u16', [compareUnicodeCodePoints('\uD800', '\uDC00'), compareUnicodeCodePoints('a', 'a\u0000')]);
  });
});
