import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

import { isObject } from '@package-utils/is-object';

import { migrateConfig, migratedEntries } from './config';
import { getIgnoreNotes, getIgnoreNotesFromText } from './ignore-patterns';
import { getRuleTexts } from './rule-texts';

interface RunOptions {
  /** What follows the command's name, such as `['migrate', '.stylelintrc']` */
  args: string[];
  cwd: string;
}

interface RunResult {
  exitCode: number;
  output: string;
}

const USAGE = `Usage: npx stylelint-plugin-defensive-css migrate [config …]

Updates the Stylelint configs in this folder, or the ones you name, from v2 to
v3 of the plugin. It edits JSON, and lists the changes to make in any other
format.
`;

const GUIDE_URL =
  'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/docs/migrations/v3.md';

/** Ships with the package, and is as deep from `dist/migrate/` as from here */
const registerUrl = new URL('../../migrations/v3.json', import.meta.url);

/** `.stylelintrc.json` and `stylelint.config.mjs`, but not `.stylelintignore` */
const configPattern = /^(?:\.stylelintrc(?:\.\w+)?|stylelint\.config\.\w+)$/;

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function toList(items: string[]): string {
  return items.map((item) => `  - ${item}\n`).join('');
}

// JSON, or nothing for YAML, JavaScript and JSON with comments
function parseJson(text: string): { value: unknown } | undefined {
  try {
    return { value: JSON.parse(text) };
  } catch {
    return undefined;
  }
}

function hasStylelintConfig(packagePath: string): boolean {
  const parsed = parseJson(readFileSync(packagePath, 'utf8'));

  return isObject(parsed?.value) && isObject(parsed.value.stylelint);
}

function getConfigPaths(cwd: string): string[] {
  return readdirSync(cwd).filter(
    (file) =>
      configPattern.test(file) ||
      (file === 'package.json' && hasStylelintConfig(resolve(cwd, file))),
  );
}

// What the script would have done to the rules and options the text mentions,
// in the register's words
function getManualChanges(text: string): string[] {
  const register: unknown = JSON.parse(readFileSync(registerUrl, 'utf8'));
  const entries = Array.isArray(register) ? register.filter(isObject) : [];

  return migratedEntries.flatMap(({ id, optionName, ruleNames }) => {
    const entry = entries.find((candidate) => candidate.id === id);
    const foundNames = ruleNames.filter((ruleName) =>
      getRuleTexts({ ruleName, text }).some(
        (ruleText) =>
          optionName === undefined ||
          new RegExp(`\\b${optionName}\\b`).test(ruleText),
      ),
    );

    return foundNames.length === 0
      ? []
      : [`${foundNames.join(', ')}: ${String(entry?.action)}`];
  });
}

function toChecks(notes: string[]): string {
  return notes.length === 0 ? '' : `  Check by hand:\n${toList(notes)}`;
}

function migrateFile({ cwd, path }: { cwd: string; path: string }): string {
  const filePath = resolve(cwd, path);
  const text = readFileSync(filePath, 'utf8');
  const parsed = parseJson(text);

  if (!parsed) {
    const notes = [...getManualChanges(text), ...getIgnoreNotesFromText(text)];

    return `${path}: not changed, because only JSON can be edited. ${
      notes.length === 0
        ? 'Nothing in it looks like it needs to change.\n'
        : `It may need these changes:\n${toList(notes)}`
    }`;
  }

  const { value } = parsed;
  const isPackage =
    basename(path) === 'package.json' &&
    isObject(value) &&
    'stylelint' in value;
  const oldConfig = isPackage ? value.stylelint : value;
  const { changes, value: config } = migrateConfig(oldConfig);
  const checks = toChecks(getIgnoreNotes(oldConfig));

  if (changes.length === 0) {
    return `${path}: ${checks === '' ? 'nothing to change' : 'not changed'}.\n${checks}`;
  }

  const indent = /^[\t ]+/m.exec(text)?.[0] ?? '  ';
  const migrated = isPackage ? { ...value, stylelint: config } : config;

  writeFileSync(filePath, `${JSON.stringify(migrated, null, indent)}\n`);

  return `${path}: updated.\n${toList(changes)}${checks}`;
}

/** Runs the package's command, and returns what to print */
export function run({ args, cwd }: RunOptions): RunResult {
  const [command, ...paths] = args;

  if (args.includes('--help')) {
    return { exitCode: 0, output: USAGE };
  }

  if (command !== 'migrate' || paths.some((path) => path.startsWith('-'))) {
    return { exitCode: 1, output: USAGE };
  }

  const configPaths = paths.length > 0 ? paths : getConfigPaths(cwd);

  if (configPaths.length === 0) {
    return {
      exitCode: 1,
      output:
        'There is no Stylelint config in this folder. Name yours, as in:\n  npx stylelint-plugin-defensive-css migrate path/to/config.json\n',
    };
  }

  let exitCode = 0;
  const reports = configPaths.map((path) => {
    try {
      return migrateFile({ cwd, path });
    } catch (error) {
      exitCode = 1;

      return `${path}: ${toErrorMessage(error)}\n`;
    }
  });

  return {
    exitCode,
    output: `${reports.join('\n')}\nSome changes depend on your project, such as \`ignore\` patterns and severities. The guide covers them:\n${GUIDE_URL}\n`,
  };
}
