/**
 * `testStandardOptions()`: generates the cases for the secondary options
 * Stylelint gives every rule, `severity`, `message` and `disableFix`, and for
 * an `ignore` option, from one reject case, and for a rule's own on/off
 * options. The conformance test requires every rule to call it.
 */

import type { LintResult, Plugin, RuleMessage } from 'stylelint';
import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';

import { toRegisteredRule } from './registered-rule';

const { lint } = stylelint;

const CUSTOM_MESSAGE = 'Custom message: %s';

/** The arguments Stylelint passes to a message function */
type MessageArgs = Parameters<Exclude<RuleMessage, string>>;

interface TestStandardOptionsSchema {
  /**
   * The text the rule compares with its `ignore` patterns for this problem,
   * such as the selector or the value. Give it when the rule has an `ignore`
   * option that follows Stylelint's string and `/regex/` conventions.
   */
  ignore?: string;
  /**
   * Secondary options with a value the rule can't use, besides the forms of a
   * toggle, such as `{ maxRatio: [1, 9] }`
   */
  invalidOptions?: Record<string, unknown>[];
  /** A case with exactly one problem */
  reject: { code: string; message: string };
  ruleName: string;
  /**
   * Each option that takes `boolean | [boolean, { severity }]`, by its name,
   * or by its path for one inside another, such as `properties.width`. Each
   * has code with exactly one problem, which the option turns on and off.
   */
  toggles?: Record<string, string>;
}

export type TestStandardOptions = (schema: TestStandardOptionsSchema) => void;

interface LintOptions {
  code: string;
  fix?: boolean;
  secondaryOptions?: Record<string, unknown>;
}

/** Forms close to a toggle's that a rule must reject, never ignore */
const invalidToggles: unknown[] = [
  'true',
  null,
  {},
  { severity: 'warning' },
  [],
  [true],
  [false],
  [true, true],
  [{ severity: 'warning' }, true],
  [true, { severity: 'info' }],
  [true, { sverity: 'warning' }],
  [true, { severity: 'warning' }, true],
];

interface ToSecondaryOptionsOptions {
  /** An option's name, or its path, such as `properties.width` */
  path: string;
  value: unknown;
}

function toSecondaryOptions({
  path,
  value,
}: ToSecondaryOptionsOptions): Record<string, unknown> {
  const [option = '', target] = path.split('.');

  return { [option]: target === undefined ? value : { [target]: value } };
}

// Stylelint 17 and later append the rule name to a custom message, and 16 doesn't
function toMessageWithoutRuleName({
  message,
  ruleName,
}: {
  message: string;
  ruleName: string;
}): string {
  return message.replace(` (${ruleName})`, '');
}

// The substitution Stylelint applies to a custom message string
function toFormattedMessage(args: MessageArgs): string {
  return args.reduce<string>(
    (message, arg) => message.replace(/%[ds]/, String(arg)),
    CUSTOM_MESSAGE,
  );
}

function toRegexString(value: string): string {
  return `/^${value.replaceAll(/[$()*+./?[\\\]^{|}]/g, String.raw`\$&`)}$/`;
}

export function getTestStandardOptions({
  plugins,
}: {
  plugins: Plugin[];
}): TestStandardOptions {
  const rules = plugins.map(toRegisteredRule);

  return ({ ignore, invalidOptions = [], reject, ruleName, toggles = {} }) => {
    const rule = rules.find(
      (registered) => registered.ruleName === ruleName,
    )?.rule;

    if (!rule) {
      throw new Error(`${ruleName} is not registered`);
    }

    async function lintCode({
      code,
      fix = false,
      secondaryOptions,
    }: LintOptions): Promise<LintResult & { fixedCode: string }> {
      const output = await lint({
        code,
        config: {
          plugins,
          rules: {
            [ruleName]: secondaryOptions ? [true, secondaryOptions] : [true],
          },
        },
        fix,
      });
      const [result] = output.results;
      const postcssResult = result?._postcssResult;

      if (!result || !postcssResult) {
        throw new TypeError('Stylelint returned no result');
      }

      expect(result.invalidOptionWarnings).toEqual([]);

      return {
        ...result,
        fixedCode: postcssResult.root.toString(postcssResult.opts.syntax),
      };
    }

    async function getOnlyWarning(
      secondaryOptions?: Record<string, unknown>,
    ): Promise<LintResult['warnings'][number]> {
      const { warnings } = await lintCode({
        code: reject.code,
        secondaryOptions,
      });
      const [warning] = warnings;

      expect(
        warnings,
        'The reject case must have exactly one problem',
      ).toHaveLength(1);

      if (!warning) {
        throw new Error('Expected a warning');
      }

      return warning;
    }

    async function expectInvalid(
      secondaryOptions: Record<string, unknown>,
    ): Promise<void> {
      const output = await lint({
        code: reject.code,
        config: { plugins, rules: { [ruleName]: [true, secondaryOptions] } },
      });
      const [result] = output.results;

      expect(result?.invalidOptionWarnings).toHaveLength(1);
      expect(result?.warnings).toEqual([]);
    }

    describe(`${ruleName} standard options`, () => {
      it('reports the sample case as an error by default', async () => {
        const warning = await getOnlyWarning();

        expect(warning.text).toBe(reject.message);
        expect(warning.severity).toBe('error');
      });

      it('applies `severity`', async () => {
        const warning = await getOnlyWarning({ severity: 'warning' });

        expect(warning.text).toBe(reject.message);
        expect(warning.severity).toBe('warning');
      });

      it('passes the arguments of its own message to a custom message', async () => {
        const calls: MessageArgs[] = [];
        const warning = await getOnlyWarning({
          message: (...args: MessageArgs) => {
            calls.push(args);

            return 'Custom message';
          },
        });
        const [args = []] = calls;
        const ownMessages = Object.values(rule.messages).map((message) =>
          typeof message === 'function' ? message(...args) : message,
        );

        expect(
          toMessageWithoutRuleName({ message: warning.text, ruleName }),
        ).toBe('Custom message');
        expect(ownMessages).toContain(reject.message);
      });

      it('fills `%s` in a custom message string', async () => {
        const calls: MessageArgs[] = [];

        await getOnlyWarning({
          message: (...args: MessageArgs) => {
            calls.push(args);

            return '';
          },
        });

        const warning = await getOnlyWarning({ message: CUSTOM_MESSAGE });

        expect(
          toMessageWithoutRuleName({ message: warning.text, ruleName }),
        ).toBe(toFormattedMessage(calls[0] ?? []));
      });

      it.runIf(rule.meta?.fixable === true)(
        'reports without fixing under `disableFix`',
        async () => {
          const fixed = await lintCode({ code: reject.code, fix: true });

          expect(fixed.fixedCode, 'The reject case must be fixable').not.toBe(
            reject.code,
          );

          const unfixed = await lintCode({
            code: reject.code,
            fix: true,
            secondaryOptions: { disableFix: true },
          });

          expect(unfixed.fixedCode).toBe(reject.code);
          expect(unfixed.warnings.map(({ text }) => text)).toEqual([
            reject.message,
          ]);
        },
      );

      describe.runIf(ignore !== undefined)('ignore', () => {
        const value = ignore ?? '';

        it.each([
          ['the exact string', value],
          ['a `/regex/` string', toRegexString(value)],
          ['a `RegExp`', new RegExp(toRegexString(value).slice(1, -1))],
        ])(
          'skips the problem with %s, in a list or on its own',
          async (_description, pattern) => {
            for (const patterns of [[pattern], pattern]) {
              const { warnings } = await lintCode({
                code: reject.code,
                secondaryOptions: { ignore: patterns },
              });

              expect(warnings).toEqual([]);
            }
          },
        );

        it('rejects a `/regex/` string that is not a valid expression', async () => {
          await expectInvalid({ ignore: ['/(/'] });
          await expectInvalid({ ignore: '/(/i' });
        });

        it('still reports with a string that only partly matches', async () => {
          const warning = await getOnlyWarning({
            ignore: [value.slice(0, -1)],
          });

          expect(warning.text).toBe(reject.message);
        });
      });

      it.each(invalidOptions)('rejects %j', async (secondaryOptions) => {
        await expectInvalid(secondaryOptions);
      });

      describe.each(Object.entries(toggles))('%s', (path, code) => {
        it.each([
          { severities: ['error'], value: true },
          { severities: [], value: false },
          { severities: ['error'], value: [true, {}] },
          { severities: ['warning'], value: [true, { severity: 'warning' }] },
          { severities: [], value: [false, {}] },
          { severities: [], value: [false, { severity: 'warning' }] },
        ])('applies $value', async ({ severities, value }) => {
          const { warnings } = await lintCode({
            code,
            secondaryOptions: toSecondaryOptions({ path, value }),
          });

          expect(warnings.map(({ severity }) => severity)).toEqual(severities);
        });

        // Wrapped, because `it.each()` spreads a value that is an array
        it.each(invalidToggles.map((value) => ({ value })))(
          'rejects $value',
          async ({ value }) => {
            await expectInvalid(toSecondaryOptions({ path, value }));
          },
        );

        it.runIf(path.includes('.'))('rejects a list', async () => {
          const [option = '', target = ''] = path.split('.');

          await expectInvalid({ [option]: [{ [target]: true }] });
        });
      });
    });
  };
}
