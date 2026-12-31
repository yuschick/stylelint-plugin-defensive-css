/**
 * Records a baseline of the plugin, so each release can be compared with
 * the last using real data. See `baselines/README.md` for each part.
 *
 * Usage: npm run baseline -- [--version <published version> | --as <version>] [--only <part,part>]
 *
 * Without `--version` it builds and records this checkout as `local`, which
 * is gitignored. With one, it installs that version from npm and records it
 * in `baselines/<version>/`. `--as` records this checkout under a version
 * that isn't published yet, so its release notes can quote the comparison.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { measureBundle, toBundleSection } from './bundle.ts';
import { measureCorrectness, toCorrectnessSection } from './correctness.ts';
import { measureInventory, toInventorySection } from './inventory.ts';
import { measureNesting, toNestingSection } from './nesting.ts';
import { measurePerformance, toPerformanceSection } from './performance.ts';
import { measureRealWorld, toRealWorldSection } from './real-world.ts';
import type { Subject } from './subject.ts';
import { loadSubject, ROOT } from './subject.ts';
import { measureTests, toTestsSection } from './tests.ts';

interface Part {
  /** Returns the data to store, and the section for `summary.md` */
  measure: (subject: Subject) => Promise<{ data: unknown; section: string }>;
  name: string;
}

const parts: Part[] = [
  {
    measure: async (subject) => {
      const data = await measureInventory(subject);

      return { data, section: toInventorySection(data) };
    },
    name: 'inventory',
  },
  {
    measure: (subject) => {
      const data = measureBundle(subject);

      return Promise.resolve({ data, section: toBundleSection(data) });
    },
    name: 'bundle',
  },
  {
    measure: (subject) => {
      const data = measureTests(subject);

      return Promise.resolve({ data, section: toTestsSection(data) });
    },
    name: 'tests',
  },
  {
    measure: async (subject) => {
      const data = await measureNesting(subject);

      return { data, section: toNestingSection(data) };
    },
    name: 'nesting',
  },
  {
    measure: async (subject) => {
      const data = await measureCorrectness(subject);

      return { data, section: toCorrectnessSection(data) };
    },
    name: 'correctness',
  },
  {
    measure: async (subject) => {
      const data = await measureRealWorld(subject);

      return { data, section: toRealWorldSection(data) };
    },
    name: 'real-world',
  },
  {
    measure: (subject) => {
      const data = measurePerformance(subject);

      return Promise.resolve({ data, section: toPerformanceSection(data) });
    },
    name: 'performance',
  },
];

// Each section starts with its own `## ` heading and runs to the next one
function replaceSections({
  sections,
  summary,
}: {
  sections: string[];
  summary: string;
}): string {
  return sections.reduce((updated, section) => {
    const heading = section.split('\n', 1)[0] ?? '';
    const start = updated.indexOf(`\n${heading}\n`);

    if (start === -1) {
      return `${updated.trimEnd()}\n\n${section}`;
    }

    const next = updated.indexOf('\n## ', start + 1);
    const end = next === -1 ? updated.length : next + 1;

    return `${updated.slice(0, start + 1)}${section.trimEnd()}\n${next === -1 ? '' : '\n'}${updated.slice(end)}`;
  }, summary);
}

const { values } = parseArgs({
  options: {
    as: { type: 'string' },
    only: { type: 'string' },
    version: { type: 'string' },
  },
});

if (values.as !== undefined && values.version !== undefined) {
  throw new Error('Use either --as or --version, not both');
}

const selectedNames = values.only?.split(',');
const selectedParts = parts.filter(
  (part) => !selectedNames || selectedNames.includes(part.name),
);
const subject = await loadSubject(values.version);
const recordedVersion = values.as ?? subject.version;

try {
  const outputDir = join(ROOT, 'baselines', recordedVersion);
  const sections = [];

  mkdirSync(outputDir, { recursive: true });

  for (const part of selectedParts) {
    process.stdout.write(`Measuring ${part.name}…\n`);

    const { data, section } = await part.measure(subject);

    writeFileSync(
      join(outputDir, `${part.name}.json`),
      `${JSON.stringify(data, null, 2)}\n`,
    );
    sections.push(section);
  }

  const summaryPath = join(outputDir, 'summary.md');

  // `--only` records a subset, so it replaces only its own sections of an
  // existing summary, and adds any that are missing
  if (selectedNames && existsSync(summaryPath)) {
    writeFileSync(
      summaryPath,
      replaceSections({
        sections,
        summary: readFileSync(summaryPath, 'utf8'),
      }),
    );
  } else if (!selectedNames) {
    writeFileSync(
      summaryPath,
      `# Baseline: ${recordedVersion}

Recorded by \`npm run baseline\` on ${new Date().toISOString().slice(0, 10)}, with Node ${process.versions.node}. Linting parts use Stylelint ${subject.stylelintVersion}, so the plugin is the only difference between two baselines. The data behind each section is in the JSON file of the same name.

${sections.join('\n')}`,
    );
  }

  execFileSync('npx', ['prettier', '--write', outputDir], {
    cwd: ROOT,
    stdio: 'ignore',
  });
  process.stdout.write(`Recorded baselines/${recordedVersion}/\n`);
} finally {
  subject.cleanUp();
}
