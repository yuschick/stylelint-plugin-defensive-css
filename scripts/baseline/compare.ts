/**
 * Compares two recorded baselines, for release notes and other writing.
 *
 * Usage: npm run baseline:compare -- 2.10.1 3.0.0
 *
 * Either can be `local`. It prints the comparison and writes it to
 * `compared-with-<from>.md` in the newer version's folder. A part that isn't
 * recorded for both is left out.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { measureBundle } from './bundle.ts';
import type { Correctness } from './correctness.ts';
import { countOutcomes } from './correctness.ts';
import type { measureInventory } from './inventory.ts';
import type { measureNesting } from './nesting.ts';
import type { measurePerformance } from './performance.ts';
import type { measureRealWorld } from './real-world.ts';
import { isRecord, readJson, ROOT, toCurrentName } from './subject.ts';
import type { measureTests } from './tests.ts';

interface PartData {
  bundle: ReturnType<typeof measureBundle>;
  correctness: Correctness;
  inventory: Awaited<ReturnType<typeof measureInventory>>;
  nesting: Awaited<ReturnType<typeof measureNesting>>;
  performance: ReturnType<typeof measurePerformance>;
  'real-world': Awaited<ReturnType<typeof measureRealWorld>>;
  tests: ReturnType<typeof measureTests>;
}

type PartName = keyof PartData;

interface Pair<Data> {
  from: Data;
  to: Data;
}

// The files are written by `npm run baseline`, so only the outermost shape is
// checked
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- GEN-01: the caller names the part, because the contents can't tell the parts apart
function isPartData<Name extends PartName>(
  value: unknown,
): value is PartData[Name] {
  return isRecord(value);
}

const [fromVersion, toVersion] = process.argv.slice(2);

if (fromVersion === undefined || toVersion === undefined) {
  throw new Error('Usage: npm run baseline:compare -- <from> <to>');
}

const versions: Pair<string> = { from: fromVersion, to: toVersion };
const missingParts: string[] = [];

function findPart<Name extends PartName>(
  name: Name,
): Pair<PartData[Name]> | undefined {
  const [fromPath, toPath] = [versions.from, versions.to].map((version) =>
    join(ROOT, 'baselines', version, `${name}.json`),
  );

  if (
    !fromPath ||
    !toPath ||
    ![fromPath, toPath].every((path) => existsSync(path))
  ) {
    missingParts.push(name);

    return undefined;
  }

  const from = readJson(fromPath);
  const to = readJson(toPath);

  if (!isPartData<Name>(from) || !isPartData<Name>(to)) {
    throw new TypeError(`${name}.json does not hold an object`);
  }

  return { from, to };
}

// Different cases would compare the cases rather than the versions
function expectSameCases({ from, name, to }: Pair<unknown> & { name: string }) {
  if (JSON.stringify(from) !== JSON.stringify(to)) {
    throw new Error(
      `The ${name} cases changed between the two. Record both again with \`npm run baseline -- --version <version> --only ${name}\`.`,
    );
  }
}

// Rounded down, so only a perfect score reads as 100%
function toShare({ count, total }: { count: number; total: number }): string {
  const percentage = total === 0 ? 100 : Math.floor((count / total) * 100);

  return `${percentage}% (${count} of ${total})`;
}

function toChange({ from, to }: Pair<number>): string {
  const percentage = Math.round(((to - from) / from) * 100);

  return percentage === 0
    ? 'Same'
    : `${percentage > 0 ? '+' : ''}${percentage}%`;
}

function toKilobytes(bytes: number): string {
  return `${(bytes / 1000).toFixed(1)} kB`;
}

function toTable({ header, rows }: { header: string[]; rows: string[][] }) {
  return [header, header.map(() => '---'), ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');
}

const versionColumns = [versions.from, versions.to];

function compareInventory(): string | undefined {
  const part = findPart('inventory');

  if (!part) {
    return undefined;
  }

  const { from, to } = part;
  const previousRules = from.rules.map(({ name }) => toCurrentName(name));
  const newRules = to.rules.filter(({ name }) => !previousRules.includes(name));

  function count(
    isIncluded: (rule: PartData['inventory']['rules'][number]) => boolean,
  ): string[] {
    return [from, to].map(({ rules }) =>
      String(rules.filter(isIncluded).length),
    );
  }

  return `## Rules

${toTable({
  header: ['', ...versionColumns],
  rows: [
    ['Rules', ...count(() => true)],
    ['With their own page', ...count(({ hasDocPage }) => hasDocPage)],
  ],
})}

New rules: ${newRules.map(({ name }) => `\`${name}\``).join(', ') || 'none'}.`;
}

function compareCorrectness(): string | undefined {
  const part = findPart('correctness');

  if (!part) {
    return undefined;
  }

  function getSharedRules(rules: Correctness['rules']): Correctness['rules'] {
    return rules.filter(({ ruleName }) =>
      [part?.from, part?.to].every((data) =>
        data?.rules.some(
          (rule) => rule.ruleName === ruleName && rule.isInVersion,
        ),
      ),
    );
  }

  const fromRules = getSharedRules(part.from.rules);
  const toRules = getSharedRules(part.to.rules);

  function toCodes(rules: Correctness['rules']): string[][] {
    return rules.map(({ results, ruleName }) => [
      ruleName,
      ...results.map(({ code }) => code),
    ]);
  }

  expectSameCases({
    from: toCodes(fromRules),
    name: 'correctness',
    to: toCodes(toRules),
  });

  const totals = [countOutcomes(fromRules), countOutcomes(toRules)];
  const ruleRows = fromRules.map((fromRule) => {
    const toRule = toRules.filter(
      ({ ruleName }) => ruleName === fromRule.ruleName,
    );

    return [
      `\`${fromRule.ruleName}\``,
      ...[[fromRule], toRule].map((rules) => {
        const { cases, correct } = countOutcomes(rules);

        return toShare({ count: correct, total: cases });
      }),
    ];
  });

  return `## Correctness

The current rule tests, for the ${fromRules.length} rules in both versions, without the cases that set an option.

**Read these with care.** Many of the cases were written because ${versions.from} got them wrong, and some cover things it never set out to check. They show how much was fixed, not how often ${versions.from} is wrong about ordinary CSS.

${toTable({
  header: ['', ...versionColumns],
  rows: [
    [
      'Correct',
      ...totals.map(({ cases, correct }) =>
        toShare({ count: correct, total: cases }),
      ),
    ],
    [
      'False alarms, in CSS that must pass',
      ...totals.map(({ acceptCases, falseAlarms }) =>
        toShare({ count: falseAlarms, total: acceptCases }),
      ),
    ],
    [
      'Missed, in CSS that must be reported',
      ...totals.map(({ missed, rejectCases }) =>
        toShare({ count: missed, total: rejectCases }),
      ),
    ],
    [
      'Reported a different number of times',
      ...totals.map(({ differentCounts, rejectCases }) =>
        toShare({ count: differentCounts, total: rejectCases }),
      ),
    ],
    [
      'Points at the right place, when correct',
      ...totals.map(({ placed, placedCases }) =>
        toShare({ count: placed, total: placedCases }),
      ),
    ],
    [
      'Fixed as expected',
      ...totals.map(({ fixCases, fixed }) =>
        toShare({ count: fixed, total: fixCases }),
      ),
    ],
  ],
})}

${toTable({ header: ['Correct, by rule', ...versionColumns], rows: ruleRows })}`;
}

function compareNesting(): string | undefined {
  const part = findPart('nesting');

  if (!part) {
    return undefined;
  }

  expectSameCases({
    from: part.from.forms.map(({ flat, nested }) => [flat, nested]),
    name: 'nesting',
    to: part.to.forms.map(({ flat, nested }) => [flat, nested]),
  });

  const measured = [part.from, part.to].map(({ coverage, forms }) => {
    const applicable = forms.filter(
      ({ status }) => status !== 'not-applicable',
    );

    return {
      coverage: toShare({
        count: coverage.filter(({ actual, expected }) => actual === expected)
          .length,
        total: coverage.length,
      }),
      extra: toShare({
        count: applicable.filter(
          ({ flatCount = 0, nestedCount = 0 }) => nestedCount > flatCount,
        ).length,
        total: applicable.length,
      }),
      missed: toShare({
        count: applicable.filter(
          ({ flatCount = 0, nestedCount = 0 }) => nestedCount < flatCount,
        ).length,
        total: applicable.length,
      }),
    };
  });

  return `## Nesting

More problems than the flat form means a false alarm. Fewer isn't always a mistake: v3 skips forms only a preprocessor can resolve, such as SCSS \`#{&}\` and Less mixins, and the retired \`@nest\`.

${toTable({
  header: ['', ...versionColumns],
  rows: [
    [
      'Nested forms with more problems than their flat form',
      ...measured.map(({ extra }) => extra),
    ],
    ['Nested forms with fewer', ...measured.map(({ missed }) => missed)],
    [
      'Paired declarations judged correctly across nesting and conditions',
      ...measured.map(({ coverage }) => coverage),
    ],
  ],
})}`;
}

function compareRealWorld(): string | undefined {
  const part = findPart('real-world');

  if (!part) {
    return undefined;
  }

  function getCounts({ fixtures }: PartData['real-world']) {
    const counts = new Map<string, number>();

    fixtures
      .flatMap((fixture) => Object.entries(fixture.counts))
      .forEach(([name, count]) => {
        const ruleName = toCurrentName(name);

        counts.set(ruleName, (counts.get(ruleName) ?? 0) + count);
      });

    return counts;
  }

  const fromCounts = getCounts(part.from);
  const toCounts = getCounts(part.to);
  const rows = [...toCounts].map(([ruleName, count]) => {
    const fromCount = fromCounts.get(ruleName);

    return [
      `\`${ruleName}\``,
      fromCount === undefined ? 'New' : String(fromCount),
      String(count),
    ];
  });

  return `## Real-world CSS

Problems reported on ${part.to.fixtures.map(({ name }) => name).join(', ')}. A change is neither good nor bad on its own: a rule may have lost false alarms, or found more, or report each problem by itself.

${toTable({ header: ['Rule', ...versionColumns], rows })}`;
}

function comparePerformance(): string | undefined {
  const part = findPart('performance');

  if (!part) {
    return undefined;
  }

  const toRules = new Map(
    part.to.rules.map(({ medianMs, name }) => [name, medianMs]),
  );
  const rules = part.from.rules.flatMap(({ medianMs, name }) => {
    const ruleName = toCurrentName(name);
    const toMs = toRules.get(ruleName);

    return toMs === undefined ? [] : [{ from: medianMs, ruleName, to: toMs }];
  });
  const total: Pair<number> = {
    from: rules.reduce((sum, { from }) => sum + from, 0),
    to: rules.reduce((sum, { to }) => sum + to, 0),
  };

  function toRow({
    from,
    label,
    to,
  }: Pair<number> & { label: string }): string[] {
    return [
      label,
      `${from.toFixed(1)} ms`,
      `${to.toFixed(1)} ms`,
      toChange({ from, to }),
    ];
  }

  return `## Performance

The time to lint ${part.to.fileCount} files. It only means something when both versions were recorded on the same machine in one session. The built-in rules didn't change, so their row shows how far the two recordings can be compared.

${toTable({
  header: ['', ...versionColumns, 'Change'],
  rows: [
    toRow({ ...total, label: `The ${rules.length} rules in both` }),
    toRow({
      from: part.from.totalMs,
      label: 'Every rule',
      to: part.to.totalMs,
    }),
    toRow({
      from: part.from.builtInTotalMs,
      label: `${part.to.builtInRules.length} built-in rules`,
      to: part.to.builtInTotalMs,
    }),
    ...rules
      .toSorted((first, second) => second.to - first.to)
      .map(({ from, ruleName, to }) =>
        toRow({ from, label: `\`${ruleName}\``, to }),
      ),
  ],
})}`;
}

function comparePackage(): string | undefined {
  const part = findPart('bundle');

  if (!part) {
    return undefined;
  }

  const { from, to } = part;

  function toRow({
    from: fromBytes,
    label,
    to: toBytes,
  }: Pair<number> & { label: string }): string[] {
    return [
      label,
      toKilobytes(fromBytes),
      toKilobytes(toBytes),
      toChange({ from: fromBytes, to: toBytes }),
    ];
  }

  return `## Package

${toTable({
  header: ['', ...versionColumns, 'Change'],
  rows: [
    toRow({
      from: from.tarball.size,
      label: 'Download',
      to: to.tarball.size,
    }),
    toRow({
      from: from.install.size,
      label: 'Installed, with dependencies',
      to: to.install.size,
    }),
    toRow({
      from: from.javascript.gzipSize,
      label: 'JavaScript, gzipped',
      to: to.javascript.gzipSize,
    }),
  ],
})}`;
}

function compareTests(): string | undefined {
  const part = findPart('tests');

  return part
    ? `## Tests

${toTable({
  header: ['', ...versionColumns, 'Change'],
  rows: [
    [
      'Tests',
      String(part.from.locked.total),
      String(part.to.locked.total),
      toChange({ from: part.from.locked.total, to: part.to.locked.total }),
    ],
  ],
})}`
    : undefined;
}

const sections = [
  compareInventory(),
  compareCorrectness(),
  compareNesting(),
  compareRealWorld(),
  comparePerformance(),
  comparePackage(),
  compareTests(),
].filter((section) => section !== undefined);

if (missingParts.length > 0) {
  sections.push(`Not recorded for both versions: ${missingParts.join(', ')}.`);
}

const outputPath = join(
  ROOT,
  'baselines',
  versions.to,
  `compared-with-${versions.from}.md`,
);
const comparison = `# ${versions.from} and ${versions.to}

Written by \`npm run baseline:compare\` from the two recorded baselines.

${sections.join('\n\n')}
`;

writeFileSync(outputPath, comparison);
execFileSync('npx', ['prettier', '--write', outputPath], {
  cwd: ROOT,
  stdio: 'ignore',
});
process.stdout.write(comparison);
