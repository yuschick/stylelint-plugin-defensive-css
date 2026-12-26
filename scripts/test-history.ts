/**
 * Shows how test time changes across the full test runs recorded in
 * `.test-history/runs.jsonl`: one row per run, then the rules and groups
 * whose time changed most between the latest run and the one before it.
 * Partial runs, such as a single file or a name filter, are left out, since
 * their times don't compare.
 *
 * Usage: npm run test:history [-- --runs 20]
 */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import type { TestRun } from '../test/history-reporter.ts';
import { formatDuration } from '../test/run-details.ts';

const HISTORY_FILE = join('.test-history', 'runs.jsonl');
const CHANGED_GROUPS = 10;

const { values } = parseArgs({
  options: { runs: { default: '10', type: 'string' } },
});

function print(text = ''): void {
  process.stdout.write(`${text}\n`);
}

// Text columns come first and align left, and the numbers after them align
// right
function toTable({
  rows,
  textColumns,
}: {
  rows: string[][];
  textColumns: number;
}): string {
  const widths = rows[0]?.map((_cell, column) =>
    Math.max(...rows.map((row) => row[column]?.length ?? 0)),
  );

  return rows
    .map((row) =>
      row
        .map((cell, column) =>
          column < textColumns
            ? cell.padEnd(widths?.[column] ?? 0)
            : cell.padStart(widths?.[column] ?? 0),
        )
        .join('  '),
    )
    .join('\n');
}

function formatChange({
  current,
  previous,
}: {
  current: number;
  previous: number;
}): string {
  const change = current - previous;
  const percent =
    previous > 0 ? ` (${Math.round((change / previous) * 100)}%)` : '';

  return `${change >= 0 ? '+' : '-'}${formatDuration(Math.abs(change))}${percent}`;
}

const fullRuns = existsSync(HISTORY_FILE)
  ? readFileSync(HISTORY_FILE, 'utf8')
      .split('\n')
      .filter((line) => line !== '')
      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- TS-09: only the history reporter writes this file, and it writes a `TestRun`
      .map((line) => JSON.parse(line) as TestRun)
      .filter(({ isFullRun }) => isFullRun)
  : [];
const shownRuns = fullRuns.slice(-Number(values.runs));

if (shownRuns.length === 0) {
  print('No full test runs recorded yet. Run `npm test` to record one.');
  process.exit(0);
}

print();
print(
  toTable({
    rows: [
      [
        'Time',
        'Commit',
        'Branch',
        'Stylelint',
        'Node',
        'Tests',
        'Failed',
        'Duration',
        'Change',
      ],
      ...shownRuns.map((run, index) => {
        const previous = shownRuns[index - 1];

        return [
          run.time.slice(0, 16).replace('T', ' '),
          `${run.commit}${run.isDirty ? '*' : ''}`,
          run.branch,
          run.stylelint,
          run.node,
          String(run.passed + run.failed),
          String(run.failed),
          formatDuration(run.durationMs),
          previous
            ? formatChange({
                current: run.durationMs,
                previous: previous.durationMs,
              })
            : '',
        ];
      }),
    ],
    textColumns: 5,
  }),
);
print();
print('* recorded with uncommitted changes');

const [previous, latest] = shownRuns.slice(-2);

if (!previous || !latest) {
  process.exit(0);
}

const previousTimes = new Map(
  previous.groups.map(({ durationMs, name }) => [name, durationMs]),
);
const changes = latest.groups
  .map(({ durationMs, name }) => ({
    current: durationMs,
    name,
    previous: previousTimes.get(name) ?? 0,
  }))
  .sort(
    (first, second) =>
      Math.abs(second.current - second.previous) -
      Math.abs(first.current - first.previous),
  )
  .slice(0, CHANGED_GROUPS);

print();
print(
  `Largest changes in the latest run, from ${previous.time.slice(0, 16).replace('T', ' ')}`,
);
print();
print(
  toTable({
    rows: [
      ['Group', 'Before', 'After', 'Change'],
      ...changes.map(({ current, name, previous: previousTime }) => [
        name,
        formatDuration(previousTime),
        formatDuration(current),
        formatChange({ current, previous: previousTime }),
      ]),
    ],
    textColumns: 1,
  }),
);
print();
