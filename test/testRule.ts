/**
 * `testRule()`: the adapter every rule test uses. It turns the accept and
 * reject cases into tests, under each parser and letter case the schema asks
 * for. AGENTS.md explains its options.
 */

import { inspect } from 'node:util';

import type { Config, Severity } from 'stylelint';
import { describe, expect, it } from 'vitest';

import { toUppercaseVariant } from './case-variants';
import { lintWithConfig } from './lint';
import type { Range } from './range-markers';
import { parseRangeMarkers } from './range-markers';

type Parser = 'less' | 'scss';

const customSyntaxes = {
  less: 'postcss-less',
  scss: 'postcss-scss',
} satisfies Record<Parser, string>;

interface TestCase {
  code: string;
  description?: string;
}

interface ExpectedWarning extends Partial<Range> {
  message?: string;
  severity?: Severity;
}

interface RejectTestCase extends TestCase, ExpectedWarning {
  fixed?: string;
  /** The problem is reported but not fixed, as in `jest-preset-stylelint` */
  unfixable?: boolean;
  warnings?: ExpectedWarning[];
}

interface TestSchema {
  accept?: TestCase[];
  /**
   * Reruns every case with property names and keywords uppercased, and
   * expects the same problems at the same ranges. Messages and fixed code are
   * compared without regard to case, because they may quote the value.
   */
  caseVariants?: boolean;
  config: unknown;
  defaultSeverity?: Severity;
  fix?: boolean;
  /** Reruns every case under each custom syntax, as its own group */
  parsers?: Parser[];
  reject?: RejectTestCase[];
  ruleName: string;
}

export type TestRule = (schema: TestSchema) => void;

interface CaseGroup {
  isUppercase: boolean;
  stylelintConfig: Config;
}

interface DescribeCasesOptions extends Pick<TestSchema, 'accept' | 'reject'> {
  fix: boolean;
  group: CaseGroup;
  title: string;
}

interface ExpectedWarningsOptions {
  ranges: Range[];
  testCase: RejectTestCase;
}

interface WarningMatcherOptions {
  shouldCheckMessage: boolean;
  warning: ExpectedWarning;
}

function getExpectedWarnings({
  ranges,
  testCase,
}: ExpectedWarningsOptions): ExpectedWarning[] {
  const { warnings = [testCase] } = testCase;

  if (ranges.length === 0) {
    return warnings;
  }

  const hasWrittenRange = warnings.some(
    ({ column, endColumn, endLine, line }) =>
      [column, endColumn, endLine, line].some((value) => value !== undefined),
  );

  if (hasWrittenRange) {
    throw new Error(
      'Give a range with markers or with `line` and `column`, not both',
    );
  }

  if (ranges.length !== warnings.length) {
    throw new Error(
      `Expected one pair of range markers per warning, found ${ranges.length} for ${warnings.length}`,
    );
  }

  return warnings.map((warning, index) => ({ ...warning, ...ranges[index] }));
}

function toWarningMatcher({
  shouldCheckMessage,
  warning: { column, endColumn, endLine, line, message, severity },
}: WarningMatcherOptions) {
  expect(message, 'Reject cases must have a message').toBeDefined();

  return Object.fromEntries(
    Object.entries({
      column,
      endColumn,
      endLine,
      line,
      severity,
      text: shouldCheckMessage ? message : undefined,
    }).filter(([, value]) => value !== undefined),
  );
}

function describeCases({
  accept = [],
  fix,
  group: { isUppercase, stylelintConfig },
  reject = [],
  title,
}: DescribeCasesOptions) {
  function toCode(code: string): string {
    return isUppercase ? toUppercaseVariant(code) : code;
  }

  // A case with nothing to uppercase would only repeat the original
  const acceptCases = isUppercase
    ? accept.filter(({ code }) => toCode(code) !== code)
    : accept;
  const rejectCases = isUppercase
    ? reject.filter(({ code }) => {
        const writtenCode = parseRangeMarkers(code).code;

        return toCode(writtenCode) !== writtenCode;
      })
    : reject;

  describe.runIf(acceptCases.length > 0)('accept', () => {
    it.each(acceptCases)(`${title} $code: $description`, async (testCase) => {
      const code = toCode(testCase.code);
      const result = await lintWithConfig({ code, config: stylelintConfig });

      expect(result.warnings).toEqual([]);
      expect(result.parseErrors).toEqual([]);
      expect(result.invalidOptionWarnings).toEqual([]);

      if (fix) {
        const fixedResult = await lintWithConfig({
          code,
          config: stylelintConfig,
          fix: true,
        });

        expect(fixedResult.fixedCode).toBe(code);
      }
    });
  });

  describe.runIf(rejectCases.length > 0)('reject', () => {
    it.each(rejectCases)(`${title} $code: $description`, async (testCase) => {
      const { fixed, unfixable = false } = testCase;
      const { code: writtenCode, ranges } = parseRangeMarkers(testCase.code);
      const code = toCode(writtenCode);
      const result = await lintWithConfig({ code, config: stylelintConfig });
      const actualWarnings = [
        ...result.invalidOptionWarnings,
        ...result.warnings,
      ];
      const expectedWarnings = getExpectedWarnings({ ranges, testCase });

      expect(result.parseErrors).toEqual([]);
      expect(actualWarnings).toHaveLength(expectedWarnings.length);

      expectedWarnings.forEach((warning, index) => {
        expect(actualWarnings[index]).toMatchObject(
          toWarningMatcher({ shouldCheckMessage: !isUppercase, warning }),
        );
      });

      if (!fix) {
        return;
      }

      if (fixed === undefined && !unfixable) {
        throw new Error(
          'With `fix: true`, reject cases must have `fixed` or `unfixable`',
        );
      }

      const fixedResult = await lintWithConfig({
        code,
        config: stylelintConfig,
        fix: true,
      });
      const { fixedCode } = fixedResult;

      if (unfixable) {
        expect(fixedCode).toBe(code);

        return;
      }

      if (isUppercase) {
        expect(fixedCode.toLowerCase()).toBe(fixed?.toLowerCase());
      } else {
        expect(fixedCode).toBe(fixed);
      }

      expect(fixedCode).not.toBe(code);

      // A fix that needs a second run to finish leaves problems after `--fix`
      const refixedResult = await lintWithConfig({
        code: fixedCode,
        config: stylelintConfig,
        fix: true,
      });

      expect(refixedResult.fixedCode).toBe(fixedCode);

      const relintResult = await lintWithConfig({
        code: fixedCode,
        config: stylelintConfig,
      });

      expect(relintResult.parseErrors).toEqual([]);
      expect(relintResult.warnings).toEqual(fixedResult.warnings);
    });
  });
}

export function getTestRule({ plugins }: Pick<Config, 'plugins'>): TestRule {
  return ({
    accept = [],
    caseVariants = false,
    config,
    defaultSeverity,
    fix = false,
    parsers = [],
    reject = [],
    ruleName,
  }) => {
    const stylelintConfig: Config = {
      defaultSeverity,
      plugins,
      rules: { [ruleName]: config },
    };
    const title = inspect(config);

    describe(ruleName, () => {
      describeCases({
        accept,
        fix,
        group: { isUppercase: false, stylelintConfig },
        reject,
        title,
      });

      // `RULE-03`: every problem in a file is reported in one run, never
      // revealed one fix at a time
      if (reject.length > 1) {
        it('reports every reject case in one run', async () => {
          const writtenCases = reject.map((testCase) => ({
            code: parseRangeMarkers(testCase.code).code,
            warnings: testCase.warnings ?? [testCase],
          }));
          const result = await lintWithConfig({
            code: writtenCases.map(({ code }) => code).join('\n\n'),
            config: stylelintConfig,
          });

          // A rule may walk at-rules before declarations, so order is not compared
          expect(result.warnings.map(({ text }) => text).toSorted()).toEqual(
            writtenCases
              .flatMap(({ warnings }) => warnings.map(({ message }) => message))
              .toSorted(),
          );
        });
      }

      parsers.forEach((parser) => {
        describe(`${parser} parser`, () => {
          describeCases({
            accept,
            fix,
            group: {
              isUppercase: false,
              stylelintConfig: {
                ...stylelintConfig,
                customSyntax: customSyntaxes[parser],
              },
            },
            reject,
            title,
          });
        });
      });

      if (!caseVariants) {
        return;
      }

      describe('uppercase', () => {
        describeCases({
          accept,
          fix,
          group: { isUppercase: true, stylelintConfig },
          reject,
          title,
        });
      });
    });
  };
}
