/**
 * Records every test run, so a change in test time can be traced to the
 * commit that caused it. Local runs append a line to the gitignored
 * `.test-history/runs.jsonl`, and `npm run test:history` shows the trend.
 * On GitHub Actions the run goes to the job summary instead, after the one
 * Vitest writes, and to `.test-history/run.json`, which the workflow uploads
 * as an artifact.
 */

import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { arch, cpus, platform, release } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';

import type {
  Reporter,
  TestModule,
  TestRunEndReason,
  TestSpecification,
  Vitest,
} from 'vitest/node';

import { formatDuration, getPackageVersion } from './run-details.ts';
import type { TestGroup } from './test-groups.ts';
import { getTestGroups } from './test-groups.ts';

export interface TestRun {
  branch: string;
  commit: string;
  cpu: string;
  durationMs: number;
  failed: number;
  files: number;
  groups: TestGroup[];
  /** Whether the commit had uncommitted changes, so its times may not be its own */
  isDirty: boolean;
  /** Whether every test file ran with no name filter, so runs compare */
  isFullRun: boolean;
  node: string;
  os: string;
  passed: number;
  reason: TestRunEndReason;
  stylelint: string;
  time: string;
}

export const HISTORY_DIR = '.test-history';

function runGit(args: string[]): string {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

// Pull requests check out a merge commit with a detached HEAD, so Actions
// names the branch instead
function getBranch(): string {
  return (
    process.env.GITHUB_HEAD_REF ||
    process.env.GITHUB_REF_NAME ||
    runGit(['rev-parse', '--abbrev-ref', 'HEAD']) ||
    'unknown'
  );
}

function toSummary(run: TestRun): string {
  const rows = run.groups.map(
    ({ durationMs, failed, name, tests }) =>
      `| ${failed > 0 ? '✗' : '✓'} ${name} | ${tests} | ${formatDuration(durationMs)} |`,
  );

  // Follows the summary Vitest's `github-actions` reporter writes, which has
  // no time by rule
  return [
    '',
    `### Tests · Stylelint ${run.stylelint} · Node ${run.node}`,
    '',
    `${run.passed} passed, ${run.failed} failed, in ${run.files} files, in ${formatDuration(run.durationMs)}.`,
    '',
    '<details><summary>Time by rule and group</summary>',
    '',
    '| Group | Tests | Time |',
    '| :---- | ----: | ---: |',
    ...rows,
    '',
    '</details>',
    '',
  ].join('\n');
}

export class HistoryReporter implements Reporter {
  private ranFiles = 0;
  private startedAt = 0;
  private vitest: Vitest | undefined;

  onInit(vitest: Vitest): void {
    this.vitest = vitest;
  }

  async onTestRunEnd(
    testModules: readonly TestModule[],
    _unhandledErrors: unknown,
    reason: TestRunEndReason,
  ): Promise<void> {
    // An interrupted run times only the tests it reached
    if (reason === 'interrupted' || !this.vitest) {
      return;
    }

    const durationMs = performance.now() - this.startedAt;
    const allFiles = await this.vitest.globTestSpecifications();
    const groups = getTestGroups(testModules);
    const run: TestRun = {
      branch: getBranch(),
      commit: runGit(['rev-parse', '--short', 'HEAD']) || 'unknown',
      cpu: `${cpus()[0]?.model ?? 'unknown'} × ${cpus().length}`,
      durationMs: Math.round(durationMs),
      failed: groups.reduce((total, { failed }) => total + failed, 0),
      files: testModules.length,
      groups,
      isDirty: runGit(['status', '--porcelain']) !== '',
      isFullRun:
        this.ranFiles === allFiles.length &&
        this.vitest.config.testNamePattern === undefined,
      node: process.versions.node,
      os: `${platform()} ${release()} ${arch()}`,
      passed: groups.reduce(
        (total, { failed, tests }) => total + tests - failed,
        0,
      ),
      reason,
      stylelint: getPackageVersion('stylelint'),
      time: new Date().toISOString(),
    };

    mkdirSync(HISTORY_DIR, { recursive: true });

    if (process.env.GITHUB_ACTIONS) {
      writeFileSync(join(HISTORY_DIR, 'run.json'), JSON.stringify(run));

      if (process.env.GITHUB_STEP_SUMMARY) {
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, toSummary(run));
      }

      return;
    }

    appendFileSync(join(HISTORY_DIR, 'runs.jsonl'), `${JSON.stringify(run)}\n`);
  }

  onTestRunStart(specifications: readonly TestSpecification[]): void {
    this.ranFiles = specifications.length;
    this.startedAt = performance.now();
  }
}
