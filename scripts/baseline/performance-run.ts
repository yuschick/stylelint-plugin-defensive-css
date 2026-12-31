/**
 * One timed run for the performance part, in its own process, because
 * Stylelint prints `TIMING` totals only when the process exits. The parent
 * passes everything as one JSON argument and reads the table from stdout.
 *
 * Usage: TIMING=all node scripts/baseline/performance-run.ts '<json>'
 */

import { readFileSync } from 'node:fs';

import type { Config } from 'stylelint';

import { importLinter, importPlugins } from './subject.ts';

export interface PerformanceRunOptions {
  files: { customSyntax?: string; path: string }[];
  pluginsPath: string;
  rules: Config['rules'];
  stylelintPath: string;
}

// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- TS-09: the parent builds this JSON from `PerformanceRunOptions`, so nothing else can arrive
const options = JSON.parse(process.argv[2] ?? '{}') as PerformanceRunOptions;
const stylelint = await importLinter(options.stylelintPath);
const plugins = await importPlugins(options.pluginsPath);

for (const { customSyntax, path } of options.files) {
  await stylelint.lint({
    code: readFileSync(path, 'utf8'),
    config: { plugins, rules: options.rules },
    customSyntax,
  });
}
