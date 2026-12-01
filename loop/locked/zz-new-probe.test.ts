import { describe, it } from 'vitest';
import { hasXmlPlistSignature, createXmlPlistSignatureProbe } from '../../../src/domain/apple/appleArchiveFormat.js';
import { parsePlistIntegerLiteral, parsePlistNonFiniteRealLiteral } from '../../../src/domain/apple/plistNumbers.js';
import { webSourceOffset } from '../../../src/domain/webSourcePosition.js';
import { classifyReferenceSourcePath, detectReferenceSourceLanguage } from '../../../src/domain/referenceSourceClassification.js';
import { normalizeArtifactPath, destinationCaseCollisionMessage } from '../../../src/artifacts/ArtifactPaths.js';

describe('probe', () => {
  it('prints', () => {
    const xml = '<?xml version="1.0" encoding="UTF-16"?>\n<plist version="1.0"><dict/></plist>';
    const le = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, 'utf16le')]);
    const be = Buffer.from([0xfe, 0xff, ...Buffer.from(Buffer.from(xml, 'utf16le').swap16())]);
    console.log('utf16le bom', hasXmlPlistSignature(le));
    console.log('utf16be bom', hasXmlPlistSignature(be));
    console.log('utf8 plain', hasXmlPlistSignature(Buffer.from(xml, 'utf8')));
    console.log('int +12', parsePlistIntegerLiteral(' +12 '));
    console.log('int 0x', parsePlistIntegerLiteral('0x'));
    console.log('real " +INF "', parsePlistNonFiniteRealLiteral(' +INF '));
    console.log('line\\r', webSourceOffset('a\rb', { line: 2, column: 0 }));
    console.log('lang Makefile.am', detectReferenceSourceLanguage('Makefile.am'));
    console.log('cls readme.md', classifyReferenceSourcePath('README.md'));
    console.log('cls a.d.ts', classifyReferenceSourcePath('src/a.d.ts'));
    console.log('norm a//b', (() => { try { return normalizeArtifactPath('a//b'); } catch (e) { return 'throws'; } })());
    console.log('case msg', destinationCaseCollisionMessage('A/b', ['a']));
  });
});
