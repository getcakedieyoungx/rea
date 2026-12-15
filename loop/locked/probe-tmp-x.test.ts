import { describe, it } from 'vitest';

import { parsePlistIntegerLiteral, parsePlistNonFiniteRealLiteral } from '../../../src/domain/apple/plistNumbers.js';
import { normalizeKunaAddress, compareKunaAddresses } from '../../../src/kuna/KunaAddress.js';
import { kunaAddressFromJsonNumber } from '../../../src/kuna/KunaJson.js';
import { addressCoordinate } from '../../../src/domain/native/addressCoordinate.js';
import { urlDeclaresQueryOrFragment } from '../../../src/domain/urlComponents.js';
import { compactStringIdentityKey } from '../../../src/domain/compactStringIdentity.js';
import { uniqueSorted } from '../../../src/domain/canonicalOrdering.js';

describe('probe', () => {
  it('prints', () => {
    const show = (label: string, value: unknown) =>
      console.log(label, '=>', JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? `${v}n` : v)));
    show('int nbsp', parsePlistIntegerLiteral('\u00a010'));
    show('int tab', parsePlistIntegerLiteral('\t10\n'));
    show('int upper hex neg', parsePlistIntegerLiteral('-0XFF'));
    show('nonfinite space', parsePlistNonFiniteRealLiteral(' inf '));
    show('kuna 0x0', normalizeKunaAddress('0x0'));
    show('kuna upper', normalizeKunaAddress('0XFF'));
    show('kuna long', normalizeKunaAddress('0x0000000000000000f'));
    show('kuna json 0', kunaAddressFromJsonNumber('0', 'k'));
    show('kuna json plus', kunaAddressFromJsonNumber('+1', 'k'));
    show('cmp', compareKunaAddresses('0x10', '0xf'));
    show('addr', addressCoordinate('a:0x10'));
    show('addr empty', addressCoordinate(':0x10'));
    show('url qs', urlDeclaresQueryOrFragment(new URL('https://x/a%3Fb#c')));
    show('url no', urlDeclaresQueryOrFragment(new URL('https://x/a')));
    show('compact', compactStringIdentityKey('abc'));
    show('unique', uniqueSorted(['b', 'a', 'b']));
  });
});
