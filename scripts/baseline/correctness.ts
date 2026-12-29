/**
 * Lints every case in the rule tests with the version being measured, and
 * records which ones it gets right. The tests are this checkout's, so they
 * define what "right" means, including where v3 decided to check more.
 */

import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import type { LintResult } from 'stylelint';

import type { Range } from '@package-test/range-markers';

import type { Subject } from './subject.ts';
import {
  findRegisteredName,
  makeTempDir,
  readJson,
  removeDir,
  ROOT,
} from './subject.ts';

export interface CorrectnessCase {
  code: string;
  /** Where each problem is expected, empty for a case that must pass */
  expected: Partial<Range>[];
  /** The code expected after `--fix`, for a rule tested with it */
  fixed?: string;
  /** Whether the case sets an option, which older versions may not have */
  hasOptions: boolean;
  ruleName: string;
}

type Outcome =
  'correct' | 'crash' | 'different-count' | 'false-alarm' | 'missed';

interface CaseResult {
  code: string;
  /** How many problems were expected, and how many were reported */
  expectedCount: number;
  /** For a case with a fix, whether the fixed code is as expected */
  isFixedAsExpected?: boolean;
  /** For a correct case with positions, whether every problem starts at its own */
  isPlacedAsExpected?: boolean;
  outcome: Outcome;
  reportedCount?: number;
}

const VITEST = join(ROOT, 'node_modules/vitest/vitest.mjs');
const CONFIG = join(import.meta.dirname, 'collect-cases.config.ts');

function isCaseList(value: unknown): value is CorrectnessCase[] {
  return Array.isArray(value);
}

function collectCases(): CorrectnessCase[] {
  const outputDir = makeTempDir('cases');

  try {
    execFileSync(process.execPath, [VITEST, 'run', '--config', CONFIG], {
      cwd: ROOT,
      env: { ...process.env, BASELINE_CASES_DIR: outputDir },
      stdio: 'pipe',
    });

    return readdirSync(outputDir)
      .sort()
      .flatMap((file) => {
        const cases = readJson(join(outputDir, file));

        if (!isCaseList(cases)) {
          throw new TypeError(`${file} does not hold a list of cases`);
        }

        return cases;
      });
  } finally {
    removeDir(outputDir);
  }
}

interface LintCaseOptions {
  code: string;
  fix?: boolean;
  registeredName: string;
  subject: Subject;
}

async function lintCase({
  code,
  fix = false,
  registeredName,
  subject,
}: LintCaseOptions): Promise<LintResult> {
  const { results } = await subject.linter.lint({
    code,
    config: { plugins: subject.plugins, rules: { [registeredName]: true } },
    fix,
  });
  const [result] = results;

  if (!result) {
    throw new TypeError('Stylelint returned no result');
  }

  return result;
}

function getOutcome({
  expectedCount,
  reportedCount,
}: {
  expectedCount: number;
  reportedCount: number;
}): Outcome {
  if (reportedCount === expectedCount) {
    return 'correct';
  }

  if (expectedCount === 0) {
    return 'false-alarm';
  }

  return reportedCount === 0 ? 'missed' : 'different-count';
}

// Only where each problem starts, which is where an editor takes you. 2.10.1
// ends its ranges after the semicolon, and that isn't worth calling wrong.
function matchesPositions({
  expected,
  warnings,
}: {
  expected: Partial<Range>[];
  warnings: LintResult['warnings'];
}): boolean {
  return expected.every(({ column, line = 1 }) =>
    warnings.some(
      (warning) => warning.column === column && warning.line === line,
    ),
  );
}

async function measureCase({
  registeredName,
  subject,
  testCase: { code, expected, fixed },
}: {
  registeredName: string;
  subject: Subject;
  testCase: CorrectnessCase;
}): Promise<CaseResult> {
  const expectedCount = expected.length;

  try {
    const { warnings } = await lintCase({ code, registeredName, subject });
    const reportedCount = warnings.length;
    const outcome = getOutcome({ expectedCount, reportedCount });
    const hasPositions =
      expectedCount > 0 && expected.every(({ column }) => column !== undefined);
    const result: CaseResult = {
      code,
      expectedCount,
      isPlacedAsExpected:
        outcome === 'correct' && hasPositions
          ? matchesPositions({ expected, warnings })
          : undefined,
      outcome,
      reportedCount,
    };

    if (fixed === undefined) {
      return result;
    }

    const { _postcssResult: postcssResult } = await lintCase({
      code,
      fix: true,
      registeredName,
      subject,
    });

    return {
      ...result,
      isFixedAsExpected:
        postcssResult?.root.toString(postcssResult.opts.syntax) === fixed,
    };
  } catch {
    return { code, expectedCount, outcome: 'crash' };
  }
}

export async function measureCorrectness(subject: Subject) {
  const cases = collectCases();
  const rules = [];

  for (const ruleName of new Set(cases.map((testCase) => testCase.ruleName))) {
    const ruleCases = cases.filter(
      (testCase) => testCase.ruleName === ruleName,
    );
    const defaultCases = ruleCases.filter(({ hasOptions }) => !hasOptions);
    const registeredName = findRegisteredName({
      plugins: subject.plugins,
      ruleName,
    });
    const results: CaseResult[] = [];

    if (registeredName !== undefined) {
      for (const testCase of defaultCases) {
        results.push(await measureCase({ registeredName, subject, testCase }));
      }
    }

    rules.push({
      caseCount: defaultCases.length,
      isInVersion: registeredName !== undefined,
      results,
      ruleName,
      skippedForOptions: ruleCases.length - defaultCases.length,
    });
  }

  return { rules };
}

export type Correctness = Awaited<ReturnType<typeof measureCorrectness>>;

/** What a set of rules got right, for the summary and for comparisons */
export function countOutcomes(rules: Correctness['rules']) {
  const results = rules.flatMap((rule) => rule.results);

  function count(isIncluded: (result: CaseResult) => boolean): number {
    return results.filter(isIncluded).length;
  }

  return {
    acceptCases: count(({ expectedCount }) => expectedCount === 0),
    cases: results.length,
    correct: count(({ outcome }) => outcome === 'correct'),
    crashes: count(({ outcome }) => outcome === 'crash'),
    differentCounts: count(({ outcome }) => outcome === 'different-count'),
    falseAlarms: count(({ outcome }) => outcome === 'false-alarm'),
    fixCases: count(({ isFixedAsExpected }) => isFixedAsExpected !== undefined),
    fixed: count(({ isFixedAsExpected }) => isFixedAsExpected === true),
    missed: count(({ outcome }) => outcome === 'missed'),
    placed: count(({ isPlacedAsExpected }) => isPlacedAsExpected === true),
    placedCases: count(
      ({ isPlacedAsExpected }) => isPlacedAsExpected !== undefined,
    ),
    rejectCases: count(({ expectedCount }) => expectedCount > 0),
  };
}

export function toCorrectnessSection({ rules }: Correctness): string {
  const measuredRules = rules.filter(({ isInVersion }) => isInVersion);
  const absentRules = rules.filter(({ isInVersion }) => !isInVersion);
  const totals = countOutcomes(measuredRules);
  const skippedCount = measuredRules.reduce(
    (total, { skippedForOptions }) => total + skippedForOptions,
    0,
  );
  const rows = measuredRules.map((rule) => {
    const counts = countOutcomes([rule]);

    return `| \`${rule.ruleName}\` | ${counts.correct} / ${counts.cases} | ${counts.falseAlarms} | ${counts.missed} | ${counts.differentCounts} | ${counts.crashes} |`;
  });

  return `## Correctness

Every case in the current rule tests, linted with this version. The tests define what is right, so a version that made a different decision counts as wrong. Only cases without options are included, which leaves out ${skippedCount}. Every case, with its CSS, is in \`correctness.json\`.

| Measure | Result |
| :-- | :-- |
| Correct cases | ${totals.correct} / ${totals.cases} |
| False alarms, in cases that must pass | ${totals.falseAlarms} / ${totals.acceptCases} |
| Missed, in cases that must be reported | ${totals.missed} / ${totals.rejectCases} |
| Reported a different number of times | ${totals.differentCounts} / ${totals.rejectCases} |
| Crashes | ${totals.crashes} |
| In the right place, of the correct reports | ${totals.placed} / ${totals.placedCases} |
| Fixed as expected | ${totals.fixed} / ${totals.fixCases} |

| Rule | Correct | False alarms | Missed | Different count | Crashes |
| :-- | :-- | --: | --: | --: | --: |
${rows.join('\n')}
${
  absentRules.length > 0
    ? `\nRules this version doesn't have: ${absentRules.map(({ ruleName }) => `\`${ruleName}\``).join(', ')}.\n`
    : ''
}`;
}
