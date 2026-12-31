/**
 * The reporter for interactive test runs: a banner, one row per rule and per
 * shared group of tests, then Vitest's own summary. It extends Vitest's
 * default reporter and drops only its line per test file, so a failure still
 * prints Vitest's full output. CI and non-interactive runs use the default
 * and `github-actions` reporters instead, as set in `vitest.config.ts`.
 */

import { styleText } from 'node:util';

import type { TestModule } from 'vitest/node';
import { DefaultReporter } from 'vitest/node';

import { formatDuration, getPackageVersion } from './run-details.ts';
import type { TestGroup } from './test-groups.ts';
import { getTestGroups } from './test-groups.ts';

function toRow({
  group,
  nameWidth,
}: {
  group: TestGroup;
  nameWidth: number;
}): string {
  const symbol =
    group.failed > 0 ? styleText('red', '✗') : styleText('green', '✓');
  const tests = `${group.tests} ${group.tests === 1 ? 'test' : 'tests'}`;
  const failed =
    group.failed > 0 ? styleText('red', ` (${group.failed} failed)`) : '';

  return ` ${symbol} ${group.name.padEnd(nameWidth)}  ${tests.padStart(11)}  ${styleText('dim', formatDuration(group.durationMs).padStart(8))}${failed}`;
}

export class DefensiveReporter extends DefaultReporter {
  private testModules: readonly TestModule[] = [];

  override onTestRunEnd(
    ...args: Parameters<DefaultReporter['onTestRunEnd']>
  ): void {
    [this.testModules] = args;
    super.onTestRunEnd(...args);
  }

  // The table replaces the line Vitest prints for each test file
  override printTestModule(): void {
    return undefined;
  }

  override reportTestSummary(
    ...args: Parameters<DefaultReporter['reportTestSummary']>
  ): void {
    const groups = getTestGroups(this.testModules);
    const nameWidth = Math.max(...groups.map(({ name }) => name.length), 0);
    const rules = groups.filter(({ isRule }) => isRule);
    const shared = groups.filter(({ isRule }) => !isRule);

    this.log();
    this.log(
      styleText('bold', ' defensive-css'),
      styleText(
        'dim',
        `· Stylelint ${getPackageVersion('stylelint')} · Node ${process.versions.node}`,
      ),
    );
    this.log();

    for (const group of rules) {
      this.log(toRow({ group, nameWidth }));
    }

    if (rules.length > 0 && shared.length > 0) {
      this.log();
    }

    for (const group of shared) {
      this.log(toRow({ group, nameWidth }));
    }

    super.reportTestSummary(...args);
  }
}
