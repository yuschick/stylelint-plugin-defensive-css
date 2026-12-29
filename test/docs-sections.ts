/**
 * Writes the parts of the documentation that come from the code: the tables of
 * rules, the presets and the list of breaking changes. A page marks each with
 * `<!-- generated:<name> -->` and `<!-- /generated -->`. It also writes
 * `rules.json`, the list of rules the package ships for other tools to read,
 * and the examples of the skill for writing CSS.
 * `docs.test.ts` fails when any of it is out of date.
 */

import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

import { format, resolveConfig } from 'prettier';
import type { Config } from 'stylelint';

import accessibility from '@package-configs/accessibility';
import recommended from '@package-configs/recommended';
import strict from '@package-configs/strict';

import migrations from '../migrations/v3.json';
import plugins from '../src';
import { getDocumentedOptions, readPage, ROOT } from './docs-pages';
import { toRegisteredRule } from './registered-rule';

const REPOSITORY_URL =
  'https://github.com/yuschick/stylelint-plugin-defensive-css';

export const SKILL_EXAMPLES_PATH = 'skills/defensive-css/examples.md';

/** The presets by name */
export const presets: Record<string, Config> = {
  accessibility,
  recommended,
  strict,
};

interface RuleSummary {
  description: string;
  instruction: string;
  isFixable: boolean;
  name: string;
  options: string[];
  page: string;
  url?: string;
}

/** `<!-- generated:rules -->` with everything up to its closing comment */
const sectionPattern =
  /(<!-- generated:([\w:-]+) -->\n)[\s\S]*?(<!-- \/generated -->)/g;

function getRules(): RuleSummary[] {
  return plugins
    .map(toRegisteredRule)
    .map(({ rule, ruleName }) => {
      const name = ruleName.replace('defensive-css/', '');
      const page = `src/rules/${name}/README.md`;
      const docsPage = readPage(page);

      return {
        description: docsPage.frontMatter.description ?? '',
        instruction: docsPage.frontMatter.instruction ?? '',
        isFixable: rule.meta?.fixable === true,
        name,
        options: getDocumentedOptions(docsPage),
        page,
        url: rule.meta?.url,
      };
    })
    .sort((first, second) => first.name.localeCompare(second.name));
}

function toSymbol(setting: unknown): string {
  if (setting === undefined) {
    return '';
  }

  // `[true, { severity: 'warning' }]`, but not one option's own severity
  return Array.isArray(setting) &&
    JSON.stringify(setting[1]).startsWith('{"severity":"warning"')
    ? '⚠️'
    : '✅';
}

function getRulesTable(path: string): string {
  const rows = getRules().map(({ description, isFixable, name, page }) =>
    [
      '',
      `[\`${name}\`](${relative(dirname(path), page)})`,
      description,
      ...[recommended, accessibility, strict].map(({ rules }) =>
        toSymbol(rules?.[`defensive-css/${name}`]),
      ),
      isFixable ? '🔧' : '',
      '',
    ].join(' | '),
  );

  return [
    '| Rule | What it does | Recommended | Accessibility | Strict | Fix |',
    '| :-- | :-- | :-: | :-: | :-: | :-: |',
    ...rows,
  ].join('\n');
}

// One line under a rule's title: the presets that enable it, and its autofix
function getRuleFacts(path: string): string {
  const name = path.split('/').at(-2) ?? '';
  const guides = relative(dirname(path), 'docs/guides');
  const presetNames = Object.entries(presets)
    .filter(([, { rules }]) => rules?.[`defensive-css/${name}`] !== undefined)
    .map(
      ([presetName]) => `[${presetName}](${guides}/presets.md#${presetName})`,
    );
  const isFixable = getRules().some(
    (rule) => rule.name === name && rule.isFixable,
  );

  return `**Presets:** ${presetNames.join(', ') || 'None'} · **Autofix:** ${isFixable ? '🔧 [Yes](#autofix)' : 'No'}`;
}

function getPresetConfig(presetName: string): string {
  return `\`\`\`json\n${JSON.stringify(presets[presetName])}\n\`\`\``;
}

// Every entry of `migrations/v3.json`, under the rule its ID starts with
function getBreakingChanges(): string {
  const ruleNames = getRules().map(({ name }) => name);
  const groups = new Map<string, string[]>();

  for (const { action, change, id, pullRequest } of migrations) {
    const name =
      ruleNames.find((ruleName) => id.startsWith(ruleName)) ??
      'The whole plugin';
    const link = `[#${pullRequest}](${REPOSITORY_URL}/pull/${pullRequest})`;

    groups.set(name, [
      ...(groups.get(name) ?? []),
      `- ${change} (${link})\n\n  **What to do:** ${action}`,
    ]);
  }

  return [...groups]
    .sort(
      ([first], [second]) =>
        Number(ruleNames.includes(first)) -
          Number(ruleNames.includes(second)) || first.localeCompare(second),
    )
    .map(
      ([name, entries]) =>
        `<details>\n<summary>${name} (${entries.length})</summary>\n\n${entries.join('\n')}\n\n</details>`,
    )
    .join('\n\n');
}

// What each rule asks for, for an agent to follow while it writes CSS
function getInstructions(): string {
  return getRules()
    .map(({ instruction, name }) => `- **\`${name}\`:** ${instruction}`)
    .join('\n');
}

function getSection({ name, path }: { name: string; path: string }): string {
  if (name === 'rules') {
    return getRulesTable(path);
  }

  if (name === 'rule') {
    return getRuleFacts(path);
  }

  if (name === 'instructions') {
    return getInstructions();
  }

  if (name === 'breaking-changes') {
    return getBreakingChanges();
  }

  const presetName = name.replace('preset:', '');

  if (!(presetName in presets)) {
    throw new Error(`${path} has an unknown generated section, "${name}"`);
  }

  return getPresetConfig(presetName);
}

// Formatted as `npm run format` would, so the generated file passes that too
async function formatFile({
  path,
  text,
}: {
  path: string;
  text: string;
}): Promise<string> {
  const filepath = join(ROOT, path);

  return format(text, { ...(await resolveConfig(filepath)), filepath });
}

/** `rules.json` as it should be: every rule, with each preset's setting for it */
export function generateManifest(): Promise<string> {
  const manifest = getRules().map(
    ({ description, isFixable, name, options, url }) => {
      const ruleName = `defensive-css/${name}`;

      return {
        description,
        fixable: isFixable,
        name: ruleName,
        options,
        presets: Object.fromEntries(
          Object.entries(presets).flatMap(([presetName, { rules }]) => {
            const setting: unknown = rules?.[ruleName];

            return setting === undefined ? [] : [[presetName, setting]];
          }),
        ),
        url,
      };
    },
  );

  return formatFile({ path: 'rules.json', text: JSON.stringify(manifest) });
}

/**
 * The skill's `examples.md` as it should be: the failing and passing examples
 * from each rule's page, which `docs.test.ts` lints there
 */
export function generateSkillExamples(): Promise<string> {
  const sections = getRules().map(({ name, page }) => {
    const examples = readPage(page)
      .blocks.filter(({ heading }) =>
        / (?:Failing|Passing) Examples$/.test(heading),
      )
      .map(
        ({ code, heading, language }) =>
          `${heading.replace(' Examples', '')}:\n\n\`\`\`${language}\n${code}\`\`\``,
      );

    return [`## ${name}`, ...examples].join('\n\n');
  });

  return formatFile({
    path: SKILL_EXAMPLES_PATH,
    text: [
      '# Examples',
      "Generated from each rule's page. ❌ is reported and ✅ passes, with the rule set to `true`.",
      ...sections,
    ].join('\n\n'),
  });
}

/** The page as it should be, with each generated section written again */
export function regeneratePage(path: string): Promise<string> {
  const text = readFileSync(join(ROOT, path), 'utf8').replace(
    sectionPattern,
    (_match, start: string, name: string, end: string) =>
      `${start}\n${getSection({ name, path })}\n\n${end}`,
  );

  return formatFile({ path, text });
}
