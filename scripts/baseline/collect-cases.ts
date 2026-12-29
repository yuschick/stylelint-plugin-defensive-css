/**
 * Replaces the rule tests' global helpers with ones that only collect, so
 * the same cases can be linted with a published version. Used as the setup
 * file of `collect-cases.config.ts`, which `correctness.ts` runs.
 */

import { writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

import { afterAll, expect, it } from 'vitest';

import type { Range } from '@package-test/range-markers';
import { parseRangeMarkers } from '@package-test/range-markers';
import type { TestRule } from '@package-test/testRule';
import { isObject } from '@package-utils/is-object';

import type { CorrectnessCase } from './correctness.ts';

type TestSchema = Parameters<TestRule>[0];
type RejectTestCase = NonNullable<TestSchema['reject']>[number];

const collectedCases: CorrectnessCase[] = [];

// An option may not exist in an older version, or may mean something else there
function hasOptions(config: unknown): boolean {
  const [primary, secondary] = [config].flat();

  return (
    primary !== true ||
    (isObject(secondary) && Object.keys(secondary).length > 0)
  );
}

function getExpectedRanges(testCase: RejectTestCase): Partial<Range>[] {
  const { ranges } = parseRangeMarkers(testCase.code);

  return ranges.length > 0
    ? ranges
    : (testCase.warnings ?? [testCase]).map(
        ({ column, endColumn, endLine, line }) => ({
          column,
          endColumn,
          endLine,
          line,
        }),
      );
}

function collectRule({
  accept = [],
  config,
  fix = false,
  reject = [],
  ruleName,
}: TestSchema) {
  const shared = { hasOptions: hasOptions(config), ruleName };

  collectedCases.push(
    ...accept.map(({ code }) => ({
      ...shared,
      code,
      expected: [],
      fixed: fix ? code : undefined,
    })),
    ...reject.map((testCase) => {
      const { code } = parseRangeMarkers(testCase.code);

      return {
        ...shared,
        code,
        expected: getExpectedRanges(testCase),
        fixed: fix && testCase.unfixable ? code : testCase.fixed,
      };
    }),
  );
}

globalThis.testNesting = () => undefined;
globalThis.testRule = collectRule;
globalThis.testStandardOptions = () => undefined;

// Vitest fails a file that has no tests
it('collects the cases of the rule', () => {
  expect(collectedCases.length).toBeGreaterThan(0);
});

afterAll(() => {
  const outputDir = process.env.BASELINE_CASES_DIR;
  const { testPath } = expect.getState();

  if (outputDir === undefined || testPath === undefined) {
    throw new Error('Run this through `npm run baseline`');
  }

  writeFileSync(
    join(outputDir, `${basename(dirname(testPath))}.json`),
    JSON.stringify(collectedCases),
  );
});
