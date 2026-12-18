import { describe, it, expect } from 'vitest';
import * as t from '@babel/types';

import { isTypeOnlyExportDeclaration } from '../../../src/domain/javascript/javascriptModuleDeclaration.js';

describe('isTypeOnlyExportDeclaration ambient declare exports', () => {
  it('treats an exported ambient variable declaration as erased', () => {
    // `export declare const x: number;` establishes no runtime value, exactly
    // like the `declare` declarations that isErasedJavaScriptDeclaration
    // already recognizes. Today the export classifier only checks the TS
    // interface/alias/declare-function shapes, so it reports false.
    const declaration = t.variableDeclaration(
      'const',
      [t.variableDeclarator(t.identifier('x'), null)],
      true,
    );
    const node = t.exportNamedDeclaration(declaration);
    expect(isTypeOnlyExportDeclaration(node)).toBe(true);
  });

  it('still treats a runtime value export as a runtime declaration', () => {
    const node = t.exportNamedDeclaration(
      t.variableDeclaration('const', [
        t.variableDeclarator(t.identifier('x'), t.numericLiteral(1)),
      ]),
    );
    expect(isTypeOnlyExportDeclaration(node)).toBe(false);
  });
});