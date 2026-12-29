/**
 * Loads the version a baseline measures, called the subject: either this
 * checkout, built, or a published version installed from npm.
 */

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import type { Config, LinterResult } from 'stylelint';

export const ROOT = resolve(import.meta.dirname, '../..');
export const PACKAGE_NAME = 'stylelint-plugin-defensive-css';
export const NAMESPACE = 'defensive-css';

export interface Linter {
  lint: (options: {
    code: string;
    config: Config;
    customSyntax?: string;
    fix?: boolean;
  }) => Promise<LinterResult>;
}

export interface Subject {
  cleanUp: () => void;
  /** The Git reference holding this version's source, such as `v2.10.1` */
  gitRef: string;
  linter: Linter;
  /** The folder of the plugin's package, holding its `package.json` */
  packageDir: string;
  plugins: Config['plugins'];
  /** The module that exports the plugins, for a child process to import */
  pluginsPath: string;
  /** Stylelint's entry module, for a child process to import */
  stylelintPath: string;
  stylelintVersion: string;
  version: string;
}

export const repositoryRequire = createRequire(join(ROOT, 'package.json'));

export function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function findStringField({
  field,
  value,
}: {
  field: string;
  value: unknown;
}): string | undefined {
  const fieldValue = isRecord(value) ? value[field] : undefined;

  return typeof fieldValue === 'string' ? fieldValue : undefined;
}

// `createPlugin()` returns the rule, while an ESM default import may wrap it
export function findRuleEntry(
  plugin: unknown,
): Record<string, unknown> | undefined {
  if (!isRecord(plugin)) {
    return undefined;
  }

  return 'ruleName' in plugin
    ? plugin
    : isRecord(plugin.default)
      ? plugin.default
      : undefined;
}

/** The name of every rule the subject's plugins register, sorted */
export function getRuleNames(plugins: Config['plugins']): string[] {
  return (Array.isArray(plugins) ? plugins : [])
    .flatMap((plugin) => {
      const ruleName = findRuleEntry(plugin)?.ruleName;

      return typeof ruleName === 'string' ? [ruleName] : [];
    })
    .sort();
}

/** Rules that were renamed, by their current name */
const previousNames: Record<string, string> = {
  [`${NAMESPACE}/no-unsafe-fluid-font-size`]: `${NAMESPACE}/no-unsafe-clamp-font-size`,
};

/** The current name of a rule that may have been recorded under an older one */
export function toCurrentName(ruleName: string): string {
  const [currentName] =
    Object.entries(previousNames).find(
      ([, previousName]) => previousName === ruleName,
    ) ?? [];

  return currentName ?? ruleName;
}

/**
 * The name the subject registers a rule under, which may be an older one.
 * Without this, a renamed rule is unknown to Stylelint and reports nothing.
 */
export function findRegisteredName({
  plugins,
  ruleName,
}: {
  plugins: Config['plugins'];
  ruleName: string;
}): string | undefined {
  return getRuleNames(plugins).find(
    (registeredName) => toCurrentName(registeredName) === ruleName,
  );
}

export function makeTempDir(purpose: string): string {
  return mkdtempSync(join(tmpdir(), `defensive-css-${purpose}-`));
}

export function removeDir(path: string) {
  rmSync(path, { force: true, recursive: true });
}

/** Runs npm quietly, failing with its output when it fails */
export function runNpm({ args, cwd }: { args: string[]; cwd: string }): string {
  return execFileSync('npm', args, { cwd, encoding: 'utf8', stdio: 'pipe' });
}

function getStylelintVersion(): string {
  const version = findStringField({
    field: 'version',
    value: readJson(repositoryRequire.resolve('stylelint/package.json')),
  });

  if (version === undefined) {
    throw new TypeError('Stylelint is not installed');
  }

  return version;
}

async function importDefault(path: string): Promise<unknown> {
  const module: unknown = await import(path);

  if (typeof module !== 'object' || module === null || !('default' in module)) {
    throw new TypeError(`${path} has no default export`);
  }

  return module.default;
}

// Stylelint's default export is a function with `lint` attached
function isLinter(value: unknown): value is Linter {
  return (
    (typeof value === 'object' || typeof value === 'function') &&
    value !== null &&
    'lint' in value &&
    typeof value.lint === 'function'
  );
}

export async function importLinter(path: string): Promise<Linter> {
  const linter = await importDefault(path);

  if (!isLinter(linter)) {
    throw new TypeError(`${path} is not Stylelint`);
  }

  return linter;
}

function isPluginList(value: unknown): value is Config['plugins'] {
  return Array.isArray(value);
}

export async function importPlugins(path: string): Promise<Config['plugins']> {
  const plugins = await importDefault(path);

  if (!isPluginList(plugins)) {
    throw new TypeError(`${path} does not export a list of plugins`);
  }

  return plugins;
}

export async function importConfig(path: string): Promise<Config> {
  const config = await importDefault(path);

  if (!isRecord(config)) {
    throw new TypeError(`${path} does not export a config`);
  }

  return config;
}

// A published version runs on the same Stylelint as this checkout, so the
// plugin is the only difference between two baselines
export async function loadSubject(
  version: string | undefined,
): Promise<Subject> {
  const stylelintVersion = getStylelintVersion();

  if (version === undefined) {
    runNpm({ args: ['run', 'build'], cwd: ROOT });

    const pluginsPath = join(ROOT, 'dist/index.mjs');
    const stylelintPath = repositoryRequire.resolve('stylelint');

    return {
      cleanUp: () => undefined,
      gitRef: 'HEAD',
      linter: await importLinter(stylelintPath),
      packageDir: ROOT,
      plugins: await importPlugins(pluginsPath),
      pluginsPath,
      stylelintPath,
      stylelintVersion,
      version: 'local',
    };
  }

  const installDir = makeTempDir('subject');

  try {
    runNpm({
      args: [
        'install',
        '--no-save',
        '--no-package-lock',
        '--ignore-scripts',
        '--legacy-peer-deps',
        `${PACKAGE_NAME}@${version}`,
        `stylelint@${stylelintVersion}`,
      ],
      cwd: installDir,
    });

    const installRequire = createRequire(join(installDir, 'package.json'));
    const pluginsPath = installRequire.resolve(PACKAGE_NAME);
    const stylelintPath = installRequire.resolve('stylelint');

    return {
      cleanUp: () => {
        removeDir(installDir);
      },
      gitRef: `v${version}`,
      linter: await importLinter(stylelintPath),
      packageDir: join(installDir, 'node_modules', PACKAGE_NAME),
      plugins: await importPlugins(pluginsPath),
      pluginsPath,
      stylelintPath,
      stylelintVersion,
      version,
    };
  } catch (error) {
    removeDir(installDir);
    throw error;
  }
}
