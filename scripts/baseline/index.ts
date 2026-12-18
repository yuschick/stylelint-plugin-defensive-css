/**
 * Records a baseline of the plugin, so each release can be compared with
 * the last using real data. See `baselines/README.md` for each part.
 *
 * Usage: npm run baseline -- [--version <published version>] [--only <part,part>]
 *
 * Without `--version` it builds and records this checkout as `local`, which
 * is gitignored. With one, it installs that version from npm and records it
 * in `baselines/<version>/`.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { measureBundle, toBundleSection } from './bundle.ts';
import { measureInventory, toInventorySection } from './inventory.ts';
import { measureNesting, toNestingSection } from './nesting.ts';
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
];

const { values } = parseArgs({
  options: { only: { type: 'string' }, version: { type: 'string' } },
});
const selectedNames = values.only?.split(',');
const selectedParts = parts.filter(
  (part) => !selectedNames || selectedNames.includes(part.name),
);
const subject = await loadSubject(values.version);

try {
  const outputDir = join(ROOT, 'baselines', subject.version);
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

  // `--only` records a subset, so it leaves the summary of a full run alone
  if (!selectedNames) {
    writeFileSync(
      join(outputDir, 'summary.md'),
      `# Baseline: ${subject.version}

Recorded by \`npm run baseline\` on ${new Date().toISOString().slice(0, 10)}, with Node ${process.versions.node}. Linting parts use Stylelint ${subject.stylelintVersion}, so the plugin is the only difference between two baselines. The data behind each section is in the JSON file of the same name.

${sections.join('\n')}`,
    );
  }

  execFileSync('npx', ['prettier', '--write', outputDir], {
    cwd: ROOT,
    stdio: 'ignore',
  });
  process.stdout.write(`Recorded baselines/${subject.version}/\n`);
} finally {
  subject.cleanUp();
}
