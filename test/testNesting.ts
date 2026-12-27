/**
 * `testNesting()`: the shared nesting test suite. It rewrites a rule's
 * accepted and reported examples into every nested form of the nesting
 * matrix, and lints each next to its flat equivalent:
 *
 * - A form that says exactly what its flat form says must give the same
 *   number of problems.
 * - A form only a preprocessor can resolve, such as SCSS `#{&}`, or legacy
 *   `@nest`, may be skipped without a report, but never reports more than its
 *   flat form (`RULE-04`).
 * - Nothing crashes, under the default parser, `postcss-scss` or
 *   `postcss-less`.
 * - The examples themselves are checked first, since a reported example that
 *   isn't reported would match its nested forms without testing anything.
 * - A fixable rule's fix on a nested form is stable when run twice.
 *
 * A pairing rule also gets the coverage cases. A rule lists each difference
 * it still has, with the reason, and the list may only shrink: a listed
 * difference that starts matching fails until it's removed.
 */

import type { Plugin } from 'stylelint';
import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';

import type {
  DeclarationPair,
  Form,
  FormCase,
  Seed,
  Syntax,
} from '../scripts/baseline/nesting-forms';
import {
  forms,
  getCoverageCases,
  findFormCase,
} from '../scripts/baseline/nesting-forms';
import { toRegisteredRule } from './registered-rule';

const { lint } = stylelint;

type SeedKind = 'accept' | 'reject';

const customSyntaxes = {
  css: undefined,
  less: 'postcss-less',
  scss: 'postcss-scss',
} satisfies Record<Syntax, string | undefined>;

/** Plain CSS forms also run under each preprocessor's parser */
const cssParsers: Syntax[] = ['css', 'scss', 'less'];

/**
 * Differences the rule still has, each keyed by the label of the form or
 * coverage case, with the reason. Each is removed once it's fixed.
 */
interface Differences {
  accept?: Record<string, string>;
  coverage?: Record<string, string>;
  reject?: Record<string, string>;
}

interface SeedSchema {
  /** Code the rule accepts, as a selector and its declarations */
  accept: Seed;
  differences?: Differences;
  pair?: never;
  /** Code the rule reports, as a selector and its declarations */
  reject: Seed;
  ruleName: string;
}

interface PairSchema {
  accept?: never;
  differences?: Differences;
  /** A pairing rule's trigger and requirement, such as `display: flex` */
  pair: DeclarationPair;
  reject?: never;
  ruleName: string;
}

export type TestNesting = (schema: PairSchema | SeedSchema) => void;

interface NestingCase extends FormCase {
  form: Form;
  kind: SeedKind;
  parser: Syntax;
}

interface LintOptions {
  code: string;
  fix?: boolean;
  parser: Syntax;
}

interface LintCount {
  count: number;
  fixedCode: string;
}

function getSeeds(schema: PairSchema | SeedSchema): [SeedKind, Seed][] {
  if (schema.pair) {
    const [trigger, requirement] = schema.pair;

    return [
      ['reject', { body: trigger, selector: '.a' }],
      ['accept', { body: `${trigger}; ${requirement}`, selector: '.a' }],
    ];
  }

  return [
    ['reject', schema.reject],
    ['accept', schema.accept],
  ];
}

function getNestingCases(schema: PairSchema | SeedSchema): NestingCase[] {
  return getSeeds(schema).flatMap(([kind, seed]) =>
    forms.flatMap((form) => {
      const formCase = findFormCase({ form, seed });
      const parsers = form.syntax === 'css' ? cssParsers : [form.syntax];

      return formCase
        ? parsers.map((parser) => ({ ...formCase, form, kind, parser }))
        : [];
    }),
  );
}

export function getTestNesting({
  plugins,
}: {
  plugins: Plugin[];
}): TestNesting {
  const rules = plugins.map(toRegisteredRule);

  return (schema) => {
    const { differences = {}, ruleName } = schema;
    const rule = rules.find(
      (registered) => registered.ruleName === ruleName,
    )?.rule;

    if (!rule) {
      throw new Error(`${ruleName} is not registered`);
    }

    async function lintCode({
      code,
      fix = false,
      parser,
    }: LintOptions): Promise<LintCount> {
      const output = await lint({
        code,
        config: { plugins, rules: { [ruleName]: true } },
        customSyntax: customSyntaxes[parser],
        fix,
      });
      const [result] = output.results;
      const postcssResult = result?._postcssResult;

      if (!result || !postcssResult) {
        throw new TypeError('Stylelint returned no result');
      }

      expect(result.parseErrors).toEqual([]);
      expect(
        result.warnings.filter(({ rule: name }) => name === 'CssSyntaxError'),
      ).toEqual([]);

      return {
        count: result.warnings.filter(({ rule: name }) => name === ruleName)
          .length,
        fixedCode: postcssResult.root.toString(postcssResult.opts.syntax),
      };
    }

    const nestingCases = getNestingCases(schema);

    describe(`${ruleName} nesting`, () => {
      it.each(getSeeds(schema))(
        '%s: the example itself',
        async (kind, { body, selector, wrap }) => {
          const example = `${selector} { ${body} }`;
          const { count } = await lintCode({
            code: wrap === undefined ? example : `${wrap} { ${example} }`,
            parser: 'css',
          });

          expect(count > 0).toBe(kind === 'reject');
        },
      );

      it.each(nestingCases)(
        '$kind: $form.label ($parser)',
        async ({ flat, form, kind, nested, parser }) => {
          const flatResult = await lintCode({ code: flat, parser });
          const nestedResult = await lintCode({ code: nested, parser });
          const reason = differences[kind]?.[form.label];

          if (reason !== undefined) {
            expect(
              nestedResult.count,
              `It now matches its flat form, so remove it from differences.${kind}: ${reason}`,
            ).not.toBe(flatResult.count);

            return;
          }

          if (form.isResolvable) {
            expect(nestedResult.count).toBe(flatResult.count);

            return;
          }

          expect([0, flatResult.count]).toContain(nestedResult.count);
        },
      );

      it.each(
        rule.meta?.fixable === true
          ? nestingCases.filter(({ kind }) => kind === 'reject')
          : [],
      )('fixes $form.label stably ($parser)', async ({ nested, parser }) => {
        const { fixedCode } = await lintCode({
          code: nested,
          fix: true,
          parser,
        });
        const refixed = await lintCode({ code: fixedCode, fix: true, parser });

        expect(refixed.fixedCode).toBe(fixedCode);
      });

      it.each(schema.pair ? getCoverageCases(schema.pair) : [])(
        'coverage: $label',
        async ({ code, expected, label, reason }) => {
          const { count } = await lintCode({ code, parser: 'css' });
          const actual = count > 0 ? 'report' : 'pass';
          const difference = differences.coverage?.[label];

          if (difference !== undefined) {
            expect(
              actual,
              `It now gives ${expected}, so remove it from differences.coverage: ${difference}`,
            ).not.toBe(expected);

            return;
          }

          expect(actual, reason).toBe(expected);
        },
      );
    });
  };
}
