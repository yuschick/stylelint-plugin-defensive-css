/**
 * Tests the package users install, not the source. It packs the plugin,
 * installs the tarball into a new project for each supported Stylelint
 * version, and lints the fixtures in `compat/` with Stylelint's CLI through
 * the `strict` preset. Every version must report exactly the problems in
 * `compat/expected.json`. It also runs the package's `migrate` command on a v2
 * config.
 *
 * Usage: npm run test:compat [-- --update]
 *
 * `--update` rewrites `compat/expected.json` from the latest Stylelint, after
 * a change to the fixtures or to what a rule reports. Read its diff before
 * committing it.
 */

import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { basename, join } from 'node:path';
import { parseArgs } from 'node:util';

import {
  isRecord,
  makeTempDir,
  removeDir,
  ROOT,
  runNpm,
} from './baseline/subject.ts';

const COMPAT_DIR = join(ROOT, 'scripts/compat');
const EXPECTED_PATH = join(COMPAT_DIR, 'expected.json');

/** The Stylelint versions CI tests, from the lowest supported to the latest */
const STYLELINT_VERSIONS = ['16.7.0', '16', '17', '18'];

interface Problem {
  column: number;
  file: string;
  line: number;
  rule: string;
  severity: string;
}

function toProblems(report: unknown): Problem[] {
  if (!Array.isArray(report)) {
    throw new TypeError('Stylelint wrote no report');
  }

  return report
    .filter(isRecord)
    .flatMap(({ source, warnings }) =>
      (Array.isArray(warnings) ? warnings : [])
        .filter(isRecord)
        .map((warning) => ({
          column: Number(warning.column),
          file: basename(String(source)),
          line: Number(warning.line),
          rule: String(warning.rule),
          severity: String(warning.severity),
        })),
    )
    .sort(
      (first, second) =>
        first.file.localeCompare(second.file) ||
        first.line - second.line ||
        first.column - second.column ||
        first.rule.localeCompare(second.rule),
    );
}

function toConfigText(setting: unknown): string {
  return `${JSON.stringify({ rules: { 'defensive-css/no-list-style-none': setting } }, null, 2)}\n`;
}

// The command reads a file from the package, so only the packed one proves it
function migrateOldConfig(projectDir: string) {
  const configPath = join(projectDir, 'v2.json');

  writeFileSync(configPath, toConfigText([true, { fix: true }]));
  // Can't be edited, so what to change comes from the packed register
  writeFileSync(
    join(projectDir, 'v2.config.mjs'),
    "export default { rules: { 'defensive-css/no-unsafe-clamp-font-size': true } };\n",
  );

  const { status, stderr, stdout } = spawnSync(
    'npx',
    ['stylelint-plugin-defensive-css', 'migrate', 'v2.json', 'v2.config.mjs'],
    { cwd: projectDir, encoding: 'utf8' },
  );

  if (
    status !== 0 ||
    readFileSync(configPath, 'utf8') !== toConfigText(true) ||
    !stdout.includes('  - defensive-css/no-unsafe-clamp-font-size: Replace')
  ) {
    throw new Error(`The migrate command failed:\n${stdout}${stderr}`);
  }
}

function lintWithStylelint({
  tarball,
  version,
}: {
  tarball: string;
  version: string;
}): Problem[] {
  const projectDir = makeTempDir(`compat-${version}`);

  try {
    writeFileSync(
      join(projectDir, 'package.json'),
      `${JSON.stringify({ private: true, type: 'module' })}\n`,
    );

    // No `--legacy-peer-deps`, so npm checks the package's peer range
    runNpm({
      args: [
        'install',
        '--no-audit',
        '--no-fund',
        tarball,
        `stylelint@${version}`,
        'postcss-less',
        'postcss-scss',
      ],
      cwd: projectDir,
    });

    for (const file of readdirSync(COMPAT_DIR)) {
      if (file !== 'expected.json') {
        copyFileSync(join(COMPAT_DIR, file), join(projectDir, file));
      }
    }

    migrateOldConfig(projectDir);

    // Stylelint exits with 2 when it reports problems, which the fixtures do
    const lint = spawnSync(
      'npx',
      [
        'stylelint',
        'fixture.*',
        '--formatter',
        'json',
        '--output-file',
        'report.json',
      ],
      { cwd: projectDir, encoding: 'utf8' },
    );

    if (lint.status !== 0 && lint.status !== 2) {
      throw new Error(`Stylelint ${version} failed:\n${lint.stderr}`);
    }

    return toProblems(
      JSON.parse(readFileSync(join(projectDir, 'report.json'), 'utf8')),
    );
  } finally {
    removeDir(projectDir);
  }
}

const { values } = parseArgs({ options: { update: { type: 'boolean' } } });
const packDir = makeTempDir('compat-pack');

try {
  runNpm({ args: ['run', 'build'], cwd: ROOT });

  const tarballName = runNpm({
    args: ['pack', '--pack-destination', packDir, '--silent'],
    cwd: ROOT,
  }).trim();
  const tarball = join(packDir, tarballName);

  if (values.update) {
    const latest = STYLELINT_VERSIONS.at(-1) ?? '';

    writeFileSync(
      EXPECTED_PATH,
      `${JSON.stringify(lintWithStylelint({ tarball, version: latest }), null, 2)}\n`,
    );
    process.stdout.write(
      `Updated scripts/compat/expected.json from Stylelint ${latest}\n`,
    );
  } else {
    const expected = readFileSync(EXPECTED_PATH, 'utf8');
    const failures = STYLELINT_VERSIONS.filter((version) => {
      const actual = `${JSON.stringify(lintWithStylelint({ tarball, version }), null, 2)}\n`;
      const isMatch = actual === expected;

      process.stdout.write(`${isMatch ? '✓' : '✗'} Stylelint ${version}\n`);

      if (!isMatch) {
        process.stdout.write(`${actual}\n`);
      }

      return !isMatch;
    });

    if (failures.length > 0) {
      process.exitCode = 1;
    }
  }
} finally {
  removeDir(packDir);
}
