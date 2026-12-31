/**
 * Records how long each rule takes on the real-world fixtures, next to some
 * of Stylelint's built-in rules. Each run is a separate process under
 * Stylelint's `TIMING`, and each rule's time is the median of the runs.
 * Timings depend on the machine, so compare two versions only when they were
 * recorded on the same machine in one session.
 */

import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import { getFixtures } from './fixtures.ts';
import type { PerformanceRunOptions } from './performance-run.ts';
import type { Subject } from './subject.ts';
import { getRuleNames, repositoryRequire } from './subject.ts';

const RUNS = 5;
const RUNNER = join(import.meta.dirname, 'performance-run.ts');

/**
 * Built-in rules that do similar work, so each rule's time has a reference:
 * values, selectors, media queries and a rule that compares every selector
 */
const BUILT_IN_RULES = {
  'declaration-block-no-duplicate-properties': true,
  'declaration-property-value-no-unknown': true,
  'font-family-no-missing-generic-family-keyword': true,
  'media-feature-name-no-unknown': true,
  'no-descending-specificity': true,
  'selector-max-type': 0,
  'selector-pseudo-class-no-unknown': true,
};

/** A row of Stylelint's `TIMING` table, such as `| 1 | color-no-invalid-hex | 1.234 | 5.0% |` */
const timingRowPattern = /^\|\s*\d+\s*\|\s*(\S+)\s*\|\s*([\d.]+)\s*\|/;

function getMedian(values: number[]): number {
  const sorted = values.toSorted((first, second) => first - second);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1
    ? (sorted[middle] ?? 0)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

function parseTimingTable(output: string): Map<string, number> {
  return new Map(
    output.split('\n').flatMap((line) => {
      const match = timingRowPattern.exec(line);

      return match?.[1] && match[2] ? [[match[1], Number(match[2])]] : [];
    }),
  );
}

export function measurePerformance(subject: Subject) {
  const ruleNames = getRuleNames(subject.plugins);
  const fixtures = getFixtures();
  const scssSyntax = repositoryRequire.resolve('postcss-scss');
  const options: PerformanceRunOptions = {
    files: fixtures.flatMap(({ files, syntax }) =>
      files.map((path) =>
        syntax === 'scss' ? { customSyntax: scssSyntax, path } : { path },
      ),
    ),
    pluginsPath: subject.pluginsPath,
    rules: {
      ...BUILT_IN_RULES,
      ...Object.fromEntries(ruleNames.map((ruleName) => [ruleName, true])),
    },
    stylelintPath: subject.stylelintPath,
  };
  const runs = Array.from({ length: RUNS }, () =>
    parseTimingTable(
      execFileSync(process.execPath, [RUNNER, JSON.stringify(options)], {
        encoding: 'utf8',
        env: { ...process.env, TIMING: 'all' },
      }),
    ),
  );

  function toRow(name: string) {
    return {
      medianMs: Number(
        getMedian(runs.map((run) => run.get(name) ?? 0)).toFixed(3),
      ),
      name,
    };
  }

  const rules = ruleNames.map(toRow);
  const builtInRules = Object.keys(BUILT_IN_RULES).map(toRow);

  function getTotal(rows: { medianMs: number }[]): number {
    return Number(
      rows.reduce((total, { medianMs }) => total + medianMs, 0).toFixed(3),
    );
  }

  return {
    builtInRules,
    builtInTotalMs: getTotal(builtInRules),
    fileCount: options.files.length,
    rules,
    runs: RUNS,
    totalMs: getTotal(rules),
  };
}

export function toPerformanceSection({
  builtInRules,
  builtInTotalMs,
  fileCount,
  rules,
  runs,
  totalMs,
}: ReturnType<typeof measurePerformance>): string {
  function toRows(rows: { medianMs: number; name: string }[]): string[] {
    return rows
      .toSorted((first, second) => second.medianMs - first.medianMs)
      .map(({ medianMs, name }) => `| \`${name}\` | ${medianMs.toFixed(3)} |`);
  }

  return `## Performance

The median time of each rule over ${runs} runs, linting all ${fileCount} real-world files, measured with Stylelint's \`TIMING\`. Times depend on the machine, so compare versions recorded on the same machine in one session.

| Rule | Median (ms) |
| --- | ---: |
${toRows(rules).join('\n')}
| **Total** | **${totalMs.toFixed(3)}** |

Built-in rules, for reference:

| Rule | Median (ms) |
| --- | ---: |
${toRows(builtInRules).join('\n')}
| **Total** | **${builtInTotalMs.toFixed(3)}** |
`;
}
