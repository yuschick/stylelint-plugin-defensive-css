import { describe, expect, it } from 'vitest';

import { isObject } from './is-object';

describe('isObject', () => {
  it('accepts only an object with named keys', () => {
    expect(isObject({ height: true })).toBe(true);
    expect(isObject([])).toBe(false);
    expect(isObject(null)).toBe(false);
    expect(isObject('height')).toBe(false);
  });
});
