import { describe, it, expect } from 'vitest';

import { discoverObjcClasses } from '../../../src/domain/symbolAnalysis.js';

describe('Objective-C legacy class-name label exclusion', () => {
  it('reports the class definition but not its class-name string label', () => {
    // `l_OBJC_CLASS_$_Widget` is the legacy class record; `l_OBJC_CLASS_NAME_$Widget`
    // is only the label of the class-name string in the class-name section.
    const classes = discoverObjcClasses(
      [
        { address: '0x1000', name: 'l_OBJC_CLASS_$_Widget' },
        { address: '0x2000', name: 'l_OBJC_CLASS_NAME_$Widget' },
      ],
      '',
    );
    expect(classes).toEqual({
      count: 1,
      classes: [{ address: '0x1000', name: 'l_OBJC_CLASS_$_Widget' }],
    });
  });

  it('keeps excluding the numeric-suffix class-name label form', () => {
    expect(
      discoverObjcClasses(
        [{ address: '0x3000', name: 'l_OBJC_CLASS_NAME_.12' }],
        '',
      ),
    ).toEqual({ count: 0, classes: [] });
  });
});