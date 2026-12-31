import type { RuleOptionsPossible, Warning } from 'stylelint';
import stylelint from 'stylelint';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { PossibleOptions } from './create-rule';
import { createRule } from './create-rule';
import type { SeverityProps } from './types';

const RULE_NAME = 'defensive-css/test-rule';
const META = { url: 'https://example.com' };

interface SecondaryOptions {
  ignore?: string | string[];
  maxCount?: number;
}

const messages = stylelint.utils.ruleMessages(RULE_NAME, {
  rejected: (prop: string) => `Unexpected "${prop}"`,
});

const testRule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { maxCount = 1 } = secondaryOptions;

    root.walkDecls((decl, index) => {
      if (index < maxCount) {
        return;
      }

      stylelint.utils.report({
        message: messages.rejected,
        messageArgs: [decl.prop],
        node: decl,
        result,
        ruleName: RULE_NAME,
      });
    });
  },
  messages,
  meta: META,
  name: RULE_NAME,
  possibleOptions: {
    ignore: [(value: unknown) => typeof value === 'string'],
    maxCount: (value: unknown) => typeof value === 'number',
  },
});

const OPTIONLESS_RULE_NAME = 'defensive-css/optionless-rule';

const optionlessRule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    root.walkDecls((decl) => {
      stylelint.utils.report({
        message: messages.rejected,
        messageArgs: [decl.prop],
        node: decl,
        result,
        ruleName: OPTIONLESS_RULE_NAME,
      });
    });
  },
  messages,
  meta: META,
  name: OPTIONLESS_RULE_NAME,
});

async function lintWith(options: unknown): Promise<{
  invalidOptions: string[];
  warnings: Warning[];
}> {
  const output = await stylelint.lint({
    code: 'a { color: red; margin: 0; }',
    config: {
      plugins: [stylelint.createPlugin(RULE_NAME, testRule)],
      rules: { [RULE_NAME]: options },
    },
  });
  const [result] = output.results;

  if (!result) {
    throw new TypeError('Stylelint returned no results');
  }

  return {
    invalidOptions: result.invalidOptionWarnings.map(({ text }) => text),
    warnings: result.warnings,
  };
}

describe('createRule', () => {
  it('carries the rule name, messages and metadata', () => {
    expect(testRule.ruleName).toBe(RULE_NAME);
    expect(testRule.messages).toBe(messages);
    expect(testRule.meta).toBe(META);
  });

  it('lints with the secondary options', async () => {
    expect((await lintWith(true)).warnings).toHaveLength(1);
    expect((await lintWith([true, { maxCount: 2 }])).warnings).toEqual([]);
  });

  it.each([false, 'always', [true, { maxCount: 'two' }]])(
    'rejects %j without linting',
    async (options) => {
      const { invalidOptions, warnings } = await lintWith(options);

      expect(invalidOptions).toHaveLength(1);
      expect(warnings).toEqual([]);
    },
  );

  it('gives a function the whole value of its option', async () => {
    const { invalidOptions } = await lintWith([true, { maxCount: [1, 2] }]);

    expect(invalidOptions).toEqual([
      `Invalid value "[1,2]" for option "maxCount" of rule "${RULE_NAME}"`,
    ]);
  });

  it.each(['margin', ['color', 'margin']])(
    'accepts %j for an option that lists its possible items',
    async (ignore) => {
      const { invalidOptions } = await lintWith([true, { ignore }]);

      expect(invalidOptions).toEqual([]);
    },
  );

  it('checks each item of a list on its own', async () => {
    const { invalidOptions } = await lintWith([true, { ignore: ['a', 1] }]);

    expect(invalidOptions).toEqual([
      `Invalid value "1" for option "ignore" of rule "${RULE_NAME}"`,
    ]);
  });

  it.each([[/maxCount/], ['maxCount'], [[{ maxCount: 1 }]]])(
    'rejects %s in place of the secondary options',
    async (secondaryOptions) => {
      const { invalidOptions } = await lintWith([true, secondaryOptions]);

      expect(invalidOptions).toHaveLength(1);
    },
  );

  it('rejects a secondary option the rule does not list', async () => {
    const { invalidOptions } = await lintWith([true, { maxCuont: 2 }]);

    expect(invalidOptions).toEqual([
      `Invalid option name "maxCuont" for rule "${RULE_NAME}"`,
    ]);
  });

  it('lints a rule without its own options when given Stylelint options', async () => {
    const output = await stylelint.lint({
      code: 'a { color: red; }',
      config: {
        plugins: [stylelint.createPlugin(OPTIONLESS_RULE_NAME, optionlessRule)],
        rules: {
          [OPTIONLESS_RULE_NAME]: [
            true,
            { message: 'Custom %s', severity: 'warning' },
          ],
        },
      },
    });
    const [result] = output.results;

    expect(result?.invalidOptionWarnings).toEqual([]);
    expect(result?.warnings.map(({ severity }) => severity)).toEqual([
      'warning',
    ]);
    expect(result?.warnings[0]?.text).toMatch(/^Custom color\b/);
  });

  it('leaves the options Stylelint applies to every rule to Stylelint', async () => {
    const { invalidOptions, warnings } = await lintWith([
      true,
      {
        disableFix: true,
        message: 'Custom %s',
        severity: 'warning',
        url: 'https://example.com/docs',
      },
    ]);

    expect(invalidOptions).toEqual([]);
    // Stylelint 16.7 doesn't append the rule name to a custom message, and
    // later versions do
    expect(warnings.map(({ severity }) => severity)).toEqual(['warning']);
    expect(warnings[0]?.text).toMatch(/^Custom margin\b/);
  });
});

describe('PossibleOptions', () => {
  it('requires every option except those Stylelint applies', () => {
    expectTypeOf<
      PossibleOptions<{ ignore?: string; severity?: 'error' }>
    >().toEqualTypeOf<{
      ignore: ((value: unknown) => boolean) | RuleOptionsPossible[];
    }>();
  });

  it('requires possibleOptions only for a rule with its own options', () => {
    // @ts-expect-error -- a rule with its own options must list them
    createRule<SecondaryOptions>({
      lint: () => undefined,
      messages,
      meta: META,
      name: RULE_NAME,
    });

    createRule<SeverityProps>({
      lint: () => undefined,
      messages,
      meta: META,
      name: RULE_NAME,
      // @ts-expect-error -- a rule without its own options lists none
      possibleOptions: { severity: ['error'] },
    });
  });
});
