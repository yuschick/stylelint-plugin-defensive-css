/**
 * Records a version's own test suite: how many tests it has, for which rules,
 * and whether they pass on the lowest and latest release of every Stylelint
 * major the version claims to support. The suite runs from the version's Git
 * tag, or from the last commit for `local`, so uncommitted changes are left
 * out.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';

import type { Subject } from './subject.ts';
import {
  findStringField,
  isRecord,
  makeTempDir,
  readJson,
  removeDir,
  ROOT,
  runNpm,
} from './subject.ts';

/** One range in a peer dependency, such as `^16.7.0` in `^16.7.0 || ^17.0.0` */
const caretRangePattern = /^\^(\d+)\.(\d+)\.(\d+)$/;

/** A rule's test file, such as `src/rules/require-flex-wrap/rule.test.ts` */
const ruleTestPattern = /src\/rules\/([\w-]+)\//;

interface SuiteRun {
  failed: number;
  failedTests: string[];
  /** One example of each kind of error, such as `AssertionError` */
  failureExamples: string[];
  failuresByRule: Record<string, number>;
  passed: number;
  stylelintVersion: string;
  todo: number;
  total: number;
}

interface VitestReport {
  numFailedTests: number;
  numPassedTests: number;
  numPendingTests: number;
  numTodoTests: number;
  numTotalTests: number;
  testResults: {
    assertionResults: {
      failureMessages?: string[];
      fullName: string;
      status: string;
    }[];
    name: string;
  }[];
}

function isVitestReport(value: unknown): value is VitestReport {
  return (
    isRecord(value) &&
    typeof value.numTotalTests === 'number' &&
    Array.isArray(value.testResults)
  );
}

function getLatestVersion(range: string): string {
  const output: unknown = JSON.parse(
    runNpm({
      args: ['view', `stylelint@${range}`, 'version', '--json'],
      cwd: ROOT,
    }),
  );
  const versions = Array.isArray(output) ? output : [output];
  const latest: unknown = versions.at(-1);

  if (typeof latest !== 'string') {
    throw new TypeError(`No Stylelint release matches ${range}`);
  }

  return latest;
}

// The lowest and latest release of each major in the peer range
function getStylelintVersions(peerRange: string): string[] {
  const versions = peerRange.split('||').flatMap((range) => {
    const match = caretRangePattern.exec(range.trim());

    return match
      ? [
          `${match[1]}.${match[2]}.${match[3]}`,
          getLatestVersion(`^${match[1]}`),
        ]
      : [];
  });

  return [...new Set(versions)];
}

function getReport(outputFile: string): VitestReport {
  const report = readJson(outputFile);

  if (!isVitestReport(report)) {
    throw new TypeError('Vitest did not write a report');
  }

  return report;
}

// Vitest exits with an error when tests fail, which is a result, not a crash
function runSuite(worktree: string): VitestReport {
  const outputFile = join(worktree, 'baseline-report.json');

  spawnSync(
    'npx',
    ['vitest', 'run', '--reporter=json', `--outputFile=${outputFile}`],
    { cwd: worktree, stdio: 'ignore' },
  );

  return getReport(outputFile);
}

function getInstalledStylelint(worktree: string): string {
  return (
    findStringField({
      field: 'version',
      value: readJson(join(worktree, 'node_modules/stylelint/package.json')),
    }) ?? 'unknown'
  );
}

function toSuiteRun({
  report,
  stylelintVersion,
}: {
  report: VitestReport;
  stylelintVersion: string;
}): SuiteRun {
  const failures = report.testResults.flatMap((file) =>
    file.assertionResults
      .filter((result) => result.status === 'failed')
      .map((result) => ({ ...result, file: file.name })),
  );
  const examples = new Map<string, string>();
  const failuresByRule: Record<string, number> = {};

  for (const failure of failures) {
    const firstLine = failure.failureMessages?.[0]?.split('\n')[0] ?? 'Unknown';
    const errorName = firstLine.split(':')[0] ?? firstLine;
    const group = ruleTestPattern.exec(failure.file)?.[1] ?? 'other';

    examples.set(errorName, examples.get(errorName) ?? firstLine);
    failuresByRule[group] = (failuresByRule[group] ?? 0) + 1;
  }

  return {
    failed: report.numFailedTests,
    failedTests: failures.map((failure) => failure.fullName),
    failureExamples: [...examples.values()],
    failuresByRule,
    passed: report.numPassedTests,
    stylelintVersion,
    todo: report.numTodoTests + report.numPendingTests,
    total: report.numTotalTests,
  };
}

function getTestsByRule(report: VitestReport): Record<string, number> {
  const counts: Record<string, number> = {};

  for (const file of report.testResults) {
    const group = ruleTestPattern.exec(file.name)?.[1] ?? 'other';

    counts[group] = (counts[group] ?? 0) + file.assertionResults.length;
  }

  return counts;
}

export function measureTests(subject: Subject) {
  const worktree = makeTempDir('tests');

  removeDir(worktree);
  execFileSync(
    'git',
    ['worktree', 'add', '--detach', worktree, subject.gitRef],
    {
      cwd: ROOT,
      stdio: 'ignore',
    },
  );

  try {
    runNpm({ args: ['ci', '--ignore-scripts'], cwd: worktree });

    const commit = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: worktree,
      encoding: 'utf8',
    }).trim();
    const manifest = readJson(join(worktree, 'package.json'));
    const peerRange = findStringField({
      field: 'stylelint',
      value: isRecord(manifest) ? manifest.peerDependencies : undefined,
    });
    const lockedReport = runSuite(worktree);
    const locked = toSuiteRun({
      report: lockedReport,
      stylelintVersion: getInstalledStylelint(worktree),
    });
    const matrix = getStylelintVersions(peerRange ?? '').map(
      (stylelintVersion) => {
        runNpm({
          args: [
            'install',
            '--no-save',
            '--ignore-scripts',
            '--legacy-peer-deps',
            `stylelint@${stylelintVersion}`,
          ],
          cwd: worktree,
        });

        return toSuiteRun({ report: runSuite(worktree), stylelintVersion });
      },
    );

    return {
      commit,
      locked,
      matrix,
      peerRange,
      testsByRule: getTestsByRule(lockedReport),
    };
  } finally {
    execFileSync('git', ['worktree', 'remove', '--force', worktree], {
      cwd: ROOT,
      stdio: 'ignore',
    });
  }
}

function toFailureScope(run: SuiteRun): string {
  if (run.passed === 0) {
    return 'Every test fails';
  }

  return Object.entries(run.failuresByRule)
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([group, count]) => `${count} in \`${group}\``)
    .join(', ');
}

function toFailureExamples(run: SuiteRun): string {
  return run.failureExamples
    .map((example) => `\`${example.replaceAll('`', "'")}\``)
    .join('; ');
}

function toFailureList(runs: SuiteRun[]): string {
  const failedRuns = runs.filter((run) => run.failed > 0);

  if (failedRuns.length === 0) {
    return '';
  }

  return `Why runs failed, with one example of each kind of error:

${failedRuns
  .map(
    (run) =>
      `- **${run.stylelintVersion}:** ${toFailureScope(run)}. ${toFailureExamples(run)}`,
  )
  .join('\n')}
`;
}

export function toTestsSection(
  baseline: ReturnType<typeof measureTests>,
): string {
  const { commit, locked, matrix, peerRange, testsByRule } = baseline;

  return `## Tests

The version's own test suite, run from commit \`${commit.slice(0, 7)}\`. It claims to support Stylelint \`${peerRange ?? 'unknown'}\`, so the suite runs on the lowest and latest release of each of those majors.

| Stylelint | Passed | Failed | Todo |
| :-- | :-- | :-- | :-- |
| ${locked.stylelintVersion} (locked) | ${locked.passed} / ${locked.total} | ${locked.failed} | ${locked.todo} |
${matrix.map((run) => `| ${run.stylelintVersion} | ${run.passed} / ${run.total} | ${run.failed} | ${run.todo} |`).join('\n')}

${toFailureList([locked, ...matrix])}
| Test file | Tests |
| :-- | :-- |
${Object.entries(testsByRule)
  .sort(([first], [second]) => first.localeCompare(second))
  .map(
    ([group, count]) =>
      `| ${group === 'other' ? 'Other test files' : `\`${group}\``} | ${count} |`,
  )
  .join('\n')}
`;
}
