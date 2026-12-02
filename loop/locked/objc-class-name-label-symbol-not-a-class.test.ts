import { describe, it, expect } from 'vitest';
import { discoverObjcClasses } from '../../../src/domain/symbolAnalysis.js';

type ClassResult = { count: number; classes: unknown[] };

const asResult = (value: unknown): ClassResult => value as ClassResult;

describe('discoverObjcClasses keeps Objective-C class identity honest', () => {
  it('does not count a local class-name label symbol as a class', () => {
    // Modern clang emits each __objc_classname string under a local label with a
    // bare digit suffix ("l_OBJC_CLASS_NAME_1"), not the dotted form the current
    // exclusion pattern expects. Those labels are section bookkeeping, not class
    // definitions, so they must not be reported. Fails today: count is 2.
    const result = asResult(
      discoverObjcClasses(
        [
          { address: '0x1000', name: 'l_OBJC_CLASS_NAME_1' },
          { address: '0x1008', name: 'l_OBJC_CLASS_NAME_2' },
          { address: '0x1010', name: 'l_OBJC_CLASS_NAME_' },
        ],
        '',
      ),
    );

    expect(result.count).toBe(0);
    expect(result.classes).toEqual([]);
  });

  it('still counts real legacy and modern class records', () => {
    const result = asResult(
      discoverObjcClasses(
        [
          { address: '0x2000', name: 'l_OBJC_CLASS_$_LegacyThing' },
          { address: '0x2008', name: 'OBJC_CLASS_$_ModernThing' },
          { address: '0x2010', name: 'l_OBJC_CLASS_NAME_1' },
        ],
        '',
      ),
    );

    expect(result.count).toBe(2);
    expect(result.classes).toEqual([
      { address: '0x2000', name: 'l_OBJC_CLASS_$_LegacyThing' },
      { address: '0x2008', name: 'OBJC_CLASS_$_ModernThing' },
    ]);
  });
});