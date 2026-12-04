import { describe, it, expect } from 'vitest';

import { embeddedDyldOverrides } from '../../../src/domain/apple/dyldEnvironment.js';

// dyld honours both prefix settings (DYLD_ROOT_PATH / DYLD_OVERLAY_PATH) only
// for simulator processes; on a real platform such as macOS it ignores them.
describe('embeddedDyldOverrides simulator-only prefix settings', () => {
  it('drops DYLD_OVERLAY_PATH on a non-simulator platform just like DYLD_ROOT_PATH', () => {
    const overrides = embeddedDyldOverrides(
      ['DYLD_ROOT_PATH=/sdk', 'DYLD_OVERLAY_PATH=/sdk'],
      [1],
    );

    expect(overrides).toEqual([]);
  });

  it('retains both prefix settings for a simulator platform', () => {
    const overrides = embeddedDyldOverrides(
      ['DYLD_ROOT_PATH=/sdk', 'DYLD_OVERLAY_PATH=/sdk'],
      [7],
    );

    expect(overrides.map(({ variable }) => variable)).toEqual([
      'DYLD_ROOT_PATH',
      'DYLD_OVERLAY_PATH',
    ]);
  });
});