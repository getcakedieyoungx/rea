import { describe, it, expect } from 'vitest';
import { isWithin } from '../../../src/domain/apple/appleBundleAnatomy.js';

describe('Apple bundle anatomy containment with a trailing separator', () => {
  it('treats a root written with a trailing separator as the same directory', () => {
    expect(isWithin('Payload/Example.app', 'Payload/Example.app/')).toBe(true);
    expect(isWithin('Payload/Example.app/Contents/MacOS', 'Payload/Example.app/')).toBe(true);
  });

  it('treats the root itself written with a trailing separator as contained', () => {
    expect(isWithin('Payload/Example.app/', 'Payload/Example.app')).toBe(true);
  });
});