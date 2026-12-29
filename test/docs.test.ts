/**
 * Proves the documentation: every CSS example does what its page says, every
 * config is valid, every relative link leads somewhere, and what is generated
 * from the code is up to date.
 */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Config } from 'stylelint';
import { describe, expect, it } from 'vitest';

import { isObject } from '@package-utils/is-object';

import migrations from '../migrations/v3.json';
import plugins from '../src';
import { migratedEntries } from '../src/migrate/config';
import type { CodeBlock, DocsPage } from './docs-pages';
import {
  getPagePaths,
  isConfig,
  readPage,
  resolveLink,
  ROOT,
} from './docs-pages';
import {
  generateManifest,
  generateSkillExamples,
  presets,
  regeneratePage,
  SKILL_EXAMPLES_PATH,
} from './docs-sections';
import { lintWithConfig } from './lint';

const EXAMPLE_LANGUAGES = ['css', 'less', 'scss'];

/** Who handles a breaking change during a migration, described in AGENTS.md */
const MIGRATION_HANDLERS = ['lint', 'none', 'review', 'script'];

/** `None.` and `None. Remove any…`, but not `None beyond fixing…` */
const noActionPattern = /^None\.(?: |$)/;

/** `src/rules/require-flex-wrap/README.md`, but not a guide */
const rulePagePattern = /^src\/rules\/([\w-]+)\/README\.md$/;

/** `stylelint-plugin-defensive-css/configs/strict`, but not another package */
const presetPattern = /^stylelint-plugin-defensive-css\/configs\/(\w+)$/;

function isStylelintConfig(value: unknown): value is Config {
  return isObject(value) && ('extends' in value || 'rules' in value);
}

function getPresetRules(name: string): Config['rules'] {
  const presetName = presetPattern.exec(name)?.[1];

  if (presetName === undefined) {
    return {};
  }

  const preset = presets[presetName];

  if (!preset) {
    throw new Error(`There is no preset called "${presetName}"`);
  }

  return preset.rules;
}

// The config with the source's plugins and presets in place of the package it
// names, and without the other packages it extends
function toConfig(json: string): Config {
  const config: unknown = JSON.parse(json);

  if (!isStylelintConfig(config)) {
    throw new TypeError(`This is not a Stylelint config:\n${json}`);
  }

  const names = [config.extends ?? []]
    .flat()
    .filter((name) => typeof name === 'string');

  return {
    ...config,
    extends: [],
    plugins,
    rules: names.reduce<Config['rules']>(
      (rules, name) => ({ ...getPresetRules(name), ...rules }),
      config.rules,
    ),
  };
}

// The config above the example, or else the one the page is about: the rule
// itself on a rule's page, and the first config in a guide
function getConfig({
  block,
  page,
}: {
  block: CodeBlock;
  page: DocsPage;
}): Config {
  const ruleName = rulePagePattern.exec(page.path)?.[1];
  const json =
    block.config ??
    (ruleName
      ? `{ "rules": { "defensive-css/${ruleName}": true } }`
      : page.blocks.find(({ config }) => config)?.config);

  if (json === undefined) {
    throw new Error(`${page.path}:${block.line} has no config to lint with`);
  }

  return toConfig(json);
}

async function lintBlock({
  block,
  fix = false,
  page,
}: {
  block: CodeBlock;
  fix?: boolean;
  page: DocsPage;
}) {
  const result = await lintWithConfig({
    code: block.code,
    config: getConfig({ block, page }),
    customSyntax:
      block.language === 'css' ? undefined : `postcss-${block.language}`,
    fix,
  });

  expect(result.invalidOptionWarnings).toEqual([]);

  return result;
}

const pages = getPagePaths().map(readPage);

describe.each(pages)('$path', (page) => {
  const examples = page.blocks.filter(({ language }) =>
    EXAMPLE_LANGUAGES.includes(language),
  );
  const failing = examples.filter(({ verdict }) => verdict === 'fails');
  const passing = examples.filter(({ verdict }) => verdict === 'passes');
  const configs = page.blocks.filter(
    ({ code, language }) => language === 'json' && isConfig(code),
  );
  const [before, after] = examples.filter(
    ({ heading }) => heading === 'Autofix',
  );
  const autofixes = before && after ? [{ after, before }] : [];

  it('has generated sections that are up to date', async () => {
    await expect(
      await regeneratePage(page.path),
      'Run `npm run docs:update`, and review what changed',
    ).toMatchFileSnapshot(join(ROOT, page.path));
  });

  it('has links that lead to a file and a heading', () => {
    expect(
      page.links.filter((link) => {
        const { hasAnchor, path } = resolveLink({ link, page });

        return !hasAnchor || !existsSync(join(ROOT, path));
      }),
    ).toEqual([]);
  });

  it('marks every example as passing or failing', () => {
    expect(
      examples
        .filter(({ verdict }) => verdict === undefined)
        .map(({ line }) => `${page.path}:${line}`),
    ).toEqual([]);
  });

  it.each(configs)('has a valid config on line $line', async ({ code }) => {
    const { invalidOptionWarnings } = await lintWithConfig({
      code: 'a {}',
      config: toConfig(code),
    });

    expect(invalidOptionWarnings).toEqual([]);
  });

  it.each(passing)(
    'reports nothing in the passing example on line $line',
    async (block) => {
      const { warnings } = await lintBlock({ block, page });

      expect(warnings).toEqual([]);
    },
  );

  // A problem in each rule of the example, so none of them passes unnoticed
  it.each(failing)(
    'reports every rule in the failing example on line $line',
    async (block) => {
      const result = await lintBlock({ block, page });
      const { warnings } = result;
      const unreported = (result._postcssResult?.root.nodes ?? [])
        .filter(({ type }) => type !== 'comment')
        .filter(
          ({ source }) =>
            !warnings.some(
              ({ line }) =>
                line >= (source?.start?.line ?? 0) &&
                line <= (source?.end?.line ?? 0),
            ),
        )
        .map(String);

      expect(unreported).toEqual([]);
      expect(
        warnings.filter(({ rule }) => !rule.startsWith('defensive-css/')),
      ).toEqual([]);
    },
  );

  it.each(autofixes)('shows what --fix gives', async (autofix) => {
    const { fixedCode } = await lintBlock({
      block: autofix.before,
      fix: true,
      page,
    });

    expect(fixedCode).toBe(autofix.after.code);
  });
});

it.each([
  { generate: generateManifest, path: 'rules.json' },
  { generate: generateSkillExamples, path: SKILL_EXAMPLES_PATH },
])('has a $path that is up to date', async ({ generate, path }) => {
  await expect(
    await generate(),
    'Run `npm run docs:update`, and review what changed',
  ).toMatchFileSnapshot(join(ROOT, path));
});

describe('migrations/v3.json', () => {
  it('has a unique ID for every breaking change', () => {
    const ids = migrations.map(({ id }) => id);

    expect(ids).toEqual([...new Set(ids)]);
  });

  it('leaves to the script exactly what the script handles', () => {
    const scriptIds = migrations
      .filter(({ handledBy }) => handledBy === 'script')
      .map(({ id }) => id);

    expect(scriptIds.sort()).toEqual(
      migratedEntries.map(({ id }) => id).sort(),
    );
  });

  it.each(migrations)(
    'says who handles $id, and what to do unless nobody has to',
    ({ action, handledBy }) => {
      expect(MIGRATION_HANDLERS).toContain(handledBy);
      expect(noActionPattern.test(action)).toBe(handledBy === 'none');
    },
  );
});

it('has every image it shows in both color schemes', () => {
  const sources = pages.flatMap(({ path }) =>
    [
      ...readFileSync(join(ROOT, path), 'utf8').matchAll(
        /(assets\/[\w-]+)--(dark|light)\.\w+/g,
      ),
    ].map(([, asset, scheme]) => `${path} ${asset} ${scheme}`),
  );
  const unpaired = sources.filter(
    (source) =>
      !sources.includes(
        source.endsWith('dark')
          ? source.replace(/dark$/, 'light')
          : source.replace(/light$/, 'dark'),
      ),
  );

  expect(unpaired).toEqual([]);
});
