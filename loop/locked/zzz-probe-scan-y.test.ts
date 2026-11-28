import { describe, it } from 'vitest';

import { webSourceOffset } from '../../../src/domain/webSourcePosition.js';
import {
  classifyReferenceSourcePath,
  detectReferenceSourceLanguage,
} from '../../../src/domain/referenceSourceClassification.js';
import { parseRecordedTransportUrl } from '../../../src/domain/recordedTransportUrl.js';
import { percentDecodeUrlPath, htmlUrlText, stripQueryAndFragment } from '../../../src/domain/artifactPathSyntax.js';
import { compactStringIdentityKey } from '../../../src/domain/compactStringIdentity.js';
import { redactExplicitText } from '../../../src/domain/explicitSensitiveValues.js';
import { dosMzImageByteLength } from '../../../src/domain/dosMz.js';
import { validateDosComLength } from '../../../src/domain/dosCom.js';
import { selectEvmWorkerLimits } from '../../../src/evm/EvmWorkerLimits.js';
import { clampLinuxResourceLimits } from '../../../src/process/LinuxResourceLimits.js';
import { readPngHeaderDimensions } from '../../../src/domain/pngHeader.js';
import { uniqueSorted } from '../../../src/domain/canonicalOrdering.js';

const p = (label: string, value: unknown) => {
  // eslint-disable-next-line no-console
  console.log('PROBE', label, JSON.stringify(value));
};

describe('probe', () => {
  it('scan', () => {
    p('webSourceOffset crlf line2', webSourceOffset('ab\r\ncd', { line: 2, column: 1 }));
    p('webSourceOffset cr line2', webSourceOffset('ab\rcd', { line: 2, column: 1 }));
    p('webSourceOffset line1 col2 of a\\r\\nb', webSourceOffset('a\r\nb', { line: 1, column: 1 }));
    p('cls vendor ts', classifyReferenceSourcePath('vendor/lib.js'));
    p('cls empty', classifyReferenceSourcePath(''));
    p('cls slash', classifyReferenceSourcePath('/'));
    p('cls tests', classifyReferenceSourcePath('tests/foo.ts'));
    p('cls Makefile', classifyReferenceSourcePath('Makefile'));
    p('cls package.json', classifyReferenceSourcePath('package.json'));
    p('lang makefile', detectReferenceSourceLanguage('Makefile'));
    p('lang .d.ts', detectReferenceSourceLanguage('a/b.d.ts'));
    p('lang cmakelists', detectReferenceSourceLanguage('CMakeLists.txt'));
    p('rtu https', parseRecordedTransportUrl('https://user:pw@example.com/a/./b?x=1#f'));
    p('rtu no slash', parseRecordedTransportUrl('https://example.com'));
    p('rtu rel', parseRecordedTransportUrl('//example.com/p'));
    p('rtu cred percent', parseRecordedTransportUrl('https://us%40er@example.com/p'));
    p('rtu query', parseRecordedTransportUrl('https://example.com/p?a=1', { includeQuery: true }));
    p('decode %41', percentDecodeUrlPath('/a%41b'));
    p('decode bad utf8', percentDecodeUrlPath('/a%C3'));
    p('decode pct alone', percentDecodeUrlPath('/a%zz'));
    p('html url', htmlUrlText(' \t/pa th\n '));
    p('strip qf', stripQueryAndFragment('a?b#c'));
    p('strip qf2', stripQueryAndFragment('#x?y'));
    p('compact', compactStringIdentityKey('x'.repeat(77)));
    p('compact2', compactStringIdentityKey('value-sha256:short'));
    p('redact', redactExplicitText('token=abc abc', ['abc']));
    p('redact overlap', redactExplicitText('abab', ['ab']));
    p('redact empty repl', redactExplicitText('[REDACTED]', ['[REDACTED]', '…']));
    const mz = Buffer.alloc(64);
    mz.write('MZ', 0, 'latin1');
    mz.writeUInt16LE(0, 2);
    mz.writeUInt16LE(2, 4);
    p('mz lastpage0', dosMzImageByteLength(mz));
    mz.writeUInt16LE(511, 2);
    mz.writeUInt16LE(1, 4);
    p('mz 1page511', dosMzImageByteLength(mz));
    p('com 0', validateDosComLength(0));
    p('com 65280', validateDosComLength(65280));
    p('com 65281', validateDosComLength(65281));
    const report = [
      'Max address space         unlimited            unlimited            bytes     ',
      'Max cpu time              unlimited            unlimited            seconds   ',
      'Max file size             1048576              2097152              bytes     ',
    ].join('\n');
    p('evm limits', selectEvmWorkerLimits(report));
    p('clamp', clampLinuxResourceLimits(
      { address_space_bytes: 1024, file_bytes: 1024, cpu_seconds: 30 },
      report,
    ));
    const png = Buffer.alloc(33);
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(png);
    png.writeUInt32BE(13, 8);
    png.write('IHDR', 12);
    png.writeUInt32BE(10, 16);
    png.writeUInt32BE(20, 20);
    p('png', readPngHeaderDimensions(png));
    p('uniqueSorted', uniqueSorted(['b', 'a', 'b', 'A']));
  });
});
