import type { Config } from 'stylelint';
import { describe, expect, it } from 'vitest';

import { lintWithConfig } from '@package-test/lint';

import plugins from '..';
import { migrateConfig } from './config';

interface MigrationCase {
  after: Config['rules'];
  before: Config['rules'];
  description: string;
}

const cases: MigrationCase[] = [
  {
    description: 'removes `fix: true`, and options left empty',
    before: { 'defensive-css/no-list-style-none': [true, { fix: true }] },
    after: { 'defensive-css/no-list-style-none': true },
  },
  {
    description: 'replaces `fix: false`, and keeps other options',
    before: {
      'defensive-css/require-grid-minmax': [
        true,
        { fix: false, severity: 'warning' },
      ],
    },
    after: {
      'defensive-css/require-grid-minmax': [
        true,
        { severity: 'warning', disableFix: true },
      ],
    },
  },
  {
    description: 'removes `x`, and keeps `y`',
    before: {
      'defensive-css/require-scrollbar-gutter': [true, { x: false, y: true }],
    },
    after: { 'defensive-css/require-scrollbar-gutter': [true, { y: true }] },
  },
  {
    description: 'removes `strict`',
    before: {
      'defensive-css/require-system-font-fallback': [true, { strict: true }],
      'defensive-css/require-pure-selectors': [true, { strict: false }],
    },
    after: {
      'defensive-css/require-system-font-fallback': true,
      'defensive-css/require-pure-selectors': true,
    },
  },
  {
    description: 'renames `ignoreAttributeSelectors`',
    before: {
      'defensive-css/require-pure-selectors': [
        true,
        { ignoreAttributeSelectors: true, ignoreElements: ['a'] },
      ],
    },
    after: {
      'defensive-css/require-pure-selectors': [
        true,
        { ignoreAttributeModifiers: true, ignoreElements: ['a'] },
      ],
    },
  },
  {
    description: 'keeps the new name of an option when a config has both',
    before: {
      'defensive-css/require-pure-selectors': [
        true,
        { ignoreAttributeModifiers: false, ignoreAttributeSelectors: true },
      ],
    },
    after: {
      'defensive-css/require-pure-selectors': [
        true,
        { ignoreAttributeModifiers: false },
      ],
    },
  },
  {
    description: 'renames a rule, in its place and with its options',
    before: {
      'defensive-css/no-unsafe-clamp-font-size': [true, { maxRatio: 3 }],
      'color-no-invalid-hex': true,
    },
    after: {
      'defensive-css/no-unsafe-fluid-font-size': [true, { maxRatio: 3 }],
      'color-no-invalid-hex': true,
    },
  },
  {
    description: 'keeps the new name of a rule when a config has both',
    before: {
      'defensive-css/no-unsafe-clamp-font-size': null,
      'defensive-css/no-unsafe-fluid-font-size': true,
    },
    after: { 'defensive-css/no-unsafe-fluid-font-size': true },
  },
];

describe('migrateConfig', () => {
  it.each(cases)('$description', async ({ after, before }) => {
    const { changes, value } = migrateConfig({ rules: before });

    expect(JSON.stringify(value)).toBe(JSON.stringify({ rules: after }));
    expect(changes).not.toEqual([]);

    // v3 accepts what comes out
    const { invalidOptionWarnings, warnings } = await lintWithConfig({
      code: '.a {}',
      config: { plugins, rules: after },
    });

    expect([...invalidOptionWarnings, ...warnings]).toEqual([]);
  });

  it('says that the old rule is removed when a config has both names', () => {
    const { changes } = migrateConfig({
      rules: {
        'defensive-css/no-unsafe-clamp-font-size': true,
        'defensive-css/no-unsafe-fluid-font-size': true,
      },
    });

    expect(changes).toEqual([expect.stringContaining(': removed, because')]);
  });

  it('updates overrides, and keeps everything else', () => {
    const { changes, value } = migrateConfig({
      extends: ['stylelint-config-standard'],
      overrides: [
        {
          files: ['*.scss'],
          rules: { 'defensive-css/no-list-style-none': [true, { fix: true }] },
        },
        { customSyntax: 'postcss-less', files: ['*.less'] },
      ],
    });

    expect(value).toEqual({
      extends: ['stylelint-config-standard'],
      overrides: [
        {
          files: ['*.scss'],
          rules: { 'defensive-css/no-list-style-none': true },
        },
        { customSyntax: 'postcss-less', files: ['*.less'] },
      ],
    });
    expect(changes).toHaveLength(1);
  });

  it.each([
    'stylelint-config-standard',
    { extends: 'stylelint-plugin-defensive-css/configs/strict' },
    {
      rules: {
        // Another rule's option of the same name
        'other/rule': [true, { fix: true, strict: true }],
        'defensive-css/no-list-style-none': null,
        'defensive-css/require-flex-wrap': [true],
        'defensive-css/require-grid-minmax': [true, { ignore: ['.a'] }],
      },
    },
  ])('changes nothing that v3 still accepts', (config) => {
    expect(migrateConfig(config)).toEqual({ changes: [], value: config });
  });

  it.each([
    {
      expected: [
        expect.stringContaining('`selector-max-type`'),
        expect.stringContaining(
          '`font-family-no-missing-generic-family-keyword`',
        ),
      ],
      strict: true,
    },
    {
      expected: [
        'defensive-css/require-pure-selectors: removed `strict`.',
        'defensive-css/require-system-font-fallback: removed `strict`.',
      ],
      strict: false,
    },
  ])('says how to keep a check when `strict` was $strict', (example) => {
    const setting = [true, { strict: example.strict }];
    const { changes } = migrateConfig({
      rules: {
        'defensive-css/require-pure-selectors': setting,
        'defensive-css/require-system-font-fallback': setting,
      },
    });

    expect(changes).toEqual(example.expected);
  });
});
