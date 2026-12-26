import { describe, expect, it } from 'vitest';

import { validateBasicOption } from './validation';

describe('validateBasicOption', () => {
  it.each([
    [true],
    [false],
    [{}],
    [{ severity: 'warning' }],
    [[true, {}]],
    [[true, { severity: 'error' }]],
    [[false, { severity: 'warning' }]],
  ])('accepts %j', (value) => {
    expect(validateBasicOption(value)).toBe(true);
  });

  it.each([
    [undefined],
    [null],
    ['true'],
    [1],
    [{ severity: 'info' }],
    [{ severity: undefined }],
    [{ level: 'warning' }],
    [[]],
    [[true]],
    [[true, { severity: 'warning' }, true]],
    [['true', { severity: 'warning' }]],
    [[true, null]],
    [[true, 'warning']],
    [[true, [{ severity: 'warning' }]]],
    [[true, { severity: 'info' }]],
    [[true, { severity: undefined }]],
  ])('rejects %j', (value) => {
    expect(validateBasicOption(value)).toBe(false);
  });
});
