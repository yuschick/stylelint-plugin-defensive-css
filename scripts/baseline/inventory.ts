/**
 * Records what a version offers: its rules, which of them fix problems, its
 * presets, and which rules have a documentation page of their own.
 */

import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import type { Subject } from './subject.ts';
import {
  importConfig,
  isRecord,
  NAMESPACE,
  readJson,
  ROOT,
} from './subject.ts';

/** A preset's export path, such as `./configs/strict`, but not `./package.json` */
const presetExportPattern = /^\.\/configs\/([\w-]+)$/;

/** A rule's documentation page, such as `src/rules/require-flex-wrap/README.md` */
const ruleDocPattern = /^src\/rules\/([\w-]+)\/README\.md$/;

interface RuleSummary {
  hasDocPage: boolean;
  isDeprecated: boolean;
  isFixable: boolean;
  name: string;
  presets: string[];
}

// `createPlugin()` returns the rule, while an ESM default import may wrap it
function getRuleEntry(plugin: unknown): Record<string, unknown> | undefined {
  if (!isRecord(plugin)) {
    return undefined;
  }

  return 'ruleName' in plugin
    ? plugin
    : isRecord(plugin.default)
      ? plugin.default
      : undefined;
}

function getMeta(entry: Record<string, unknown>): Record<string, unknown> {
  const { rule } = entry;
  const meta: unknown =
    typeof rule === 'function' && 'meta' in rule ? rule.meta : undefined;

  return isRecord(meta) ? meta : {};
}

// The files at a Git reference, or none when the reference doesn't exist
function getFilesAtRef(gitRef: string): string[] {
  try {
    return execFileSync(
      'git',
      ['ls-tree', '-r', '--name-only', gitRef, 'src/rules'],
      { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' },
    )
      .split('\n')
      .filter(Boolean);
  } catch {
    return [];
  }
}

function getImportTarget(target: unknown): string | undefined {
  if (typeof target === 'string') {
    return target;
  }

  if (!isRecord(target)) {
    return undefined;
  }

  const importTarget = target.import ?? target.default;

  return typeof importTarget === 'string' ? importTarget : undefined;
}

async function getPresets(
  packageDir: string,
): Promise<{ name: string; rules: string[] }[]> {
  const manifest = readJson(join(packageDir, 'package.json'));
  const exportsField = isRecord(manifest) ? manifest.exports : undefined;
  const presets = [];

  for (const [exportPath, target] of Object.entries(
    isRecord(exportsField) ? exportsField : {},
  )) {
    const name = presetExportPattern.exec(exportPath)?.[1];
    const importTarget = getImportTarget(target);

    if (name === undefined || importTarget === undefined) {
      continue;
    }

    const config = await importConfig(join(packageDir, importTarget));

    presets.push({ name, rules: Object.keys(config.rules ?? {}).sort() });
  }

  return presets.sort((first, second) => first.name.localeCompare(second.name));
}

export async function measureInventory(subject: Subject) {
  const presets = await getPresets(subject.packageDir);
  const docPages = new Set(
    getFilesAtRef(subject.gitRef).flatMap(
      (file) => ruleDocPattern.exec(file)?.[1] ?? [],
    ),
  );

  const plugins = Array.isArray(subject.plugins) ? subject.plugins : [];
  const rules: RuleSummary[] = plugins
    .map(getRuleEntry)
    .flatMap((entry) => {
      if (entry === undefined || typeof entry.ruleName !== 'string') {
        return [];
      }

      const { ruleName } = entry;
      const meta = getMeta(entry);
      const folder = ruleName.replace(`${NAMESPACE}/`, '');

      return [
        {
          hasDocPage: docPages.has(folder),
          isDeprecated: meta.deprecated === true,
          isFixable: meta.fixable === true,
          name: ruleName,
          presets: presets
            .filter((preset) => preset.rules.includes(ruleName))
            .map((preset) => preset.name),
        },
      ];
    })
    .sort((first, second) => first.name.localeCompare(second.name));

  return { presets, rules };
}

export function toInventorySection(
  baseline: Awaited<ReturnType<typeof measureInventory>>,
): string {
  const { presets, rules } = baseline;

  function count(isIncluded: (rule: RuleSummary) => boolean): number {
    return rules.filter(isIncluded).length;
  }

  return `## Inventory

| Measure | Result |
| :-- | :-- |
| Rules | ${rules.length} |
| Fixable rules | ${count((rule) => rule.isFixable)} |
| Deprecated rules | ${count((rule) => rule.isDeprecated)} |
| Rules with their own doc page | ${count((rule) => rule.hasDocPage)} |
| Presets | ${presets.map((preset) => `\`${preset.name}\` (${preset.rules.length} rules)`).join(', ')} |

| Rule | Fixable | Doc page | Presets |
| :-- | :-- | :-- | :-- |
${rules.map((rule) => `| \`${rule.name}\` | ${rule.isFixable ? 'Yes' : ''} | ${rule.hasDocPage ? 'Yes' : ''} | ${rule.presets.join(', ')} |`).join('\n')}
`;
}
