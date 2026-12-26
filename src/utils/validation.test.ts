import { describe, expect, it } from 'vitest';

import { isObject, isToggleOption } from './validation';

describe('isToggleOption', () => {
  it.each([
    [true],
    [false],
    [[true, {}]],
    [[true, { severity: 'error' }]],
    [[false, { severity: 'warning' }]],
  ])('accepts %j', (value) => {
    expect(isToggleOption(value)).toBe(true);
  });

  it.each([
    [undefined],
    [null],
    ['true'],
    [1],
    [{}],
    [{ severity: 'warning' }],
    [[]],
    [[true]],
    [[true, { severity: 'warning' }, true]],
    [['true', { severity: 'warning' }]],
    [[true, null]],
    [[true, 'warning']],
    [[true, [{ severity: 'warning' }]]],
    [[true, { severity: 'info' }]],
    [[true, { severity: undefined }]],
    [[true, { sverity: 'warning' }]],
    [[true, { level: 1, severity: 'warning' }]],
  ])('rejects %j', (value) => {
    expect(isToggleOption(value)).toBe(false);
  });
});

describe('isObject', () => {
  it('accepts only an object with named keys', () => {
    expect(isObject({ height: true })).toBe(true);
    expect(isObject([])).toBe(false);
    expect(isObject(null)).toBe(false);
    expect(isObject('height')).toBe(false);
  });
});
