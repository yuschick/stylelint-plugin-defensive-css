import { describe, expect, it } from 'vitest';

import type { Toggle, ToggleOption } from './toggle-option';
import { isToggleOption, toToggle } from './toggle-option';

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

describe('toToggle', () => {
  it.each([
    { option: undefined, toggle: { isEnabled: true } },
    { option: true, toggle: { isEnabled: true } },
    { option: false, toggle: { isEnabled: false } },
    { option: [true, {}], toggle: { isEnabled: true } },
    {
      option: [false, { severity: 'warning' }],
      toggle: { isEnabled: false, severity: 'warning' },
    },
  ] satisfies { option?: ToggleOption; toggle: Toggle }[])(
    'reads $option',
    ({ option, toggle }) => {
      expect(toToggle(option)).toEqual(toggle);
    },
  );
});
