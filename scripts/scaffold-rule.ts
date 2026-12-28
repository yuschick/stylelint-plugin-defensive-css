/**
 * Creates a rule folder from the current rule template and registers the
 * rule in `src/index.ts`.
 *
 * Usage: npm run scaffold:rule -- <rule-name> [--fixable]
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const ROOT = resolve(import.meta.dirname, '..');
const RULES_DIR = join(ROOT, 'src/rules');
const ENTRY_FILE = join(ROOT, 'src/index.ts');
const REPOSITORY_URL =
  'https://github.com/yuschick/stylelint-plugin-defensive-css';
/** `require-flex-wrap`, but not `flex-wrap` or `noFlexWrap` */
const RULE_NAME_PATTERN = /^(no|require)(-[a-z0-9]+)+$/;

interface RuleNames {
  camelName: string;
  fullName: string;
  ruleName: string;
}

interface TemplateOptions {
  isFixable: boolean;
  names: RuleNames;
}

function toCamelCase(ruleName: string): string {
  return ruleName.replace(/-([a-z0-9])/g, (_match, letter: string) =>
    letter.toUpperCase(),
  );
}

function getIndexTemplate({ camelName }: RuleNames): string {
  return `import stylelint from 'stylelint';

import * as meta from './meta';
import { ${camelName} } from './rule';

export const ${camelName}Plugin = stylelint.createPlugin(meta.name, ${camelName});
`;
}

function getMetaTemplate({ isFixable, names }: TemplateOptions): string {
  return `import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = '${names.fullName}';

export const messages = ruleMessages(name, {
  // TODO: say what is expected or disallowed (RULE-06)
  rejected: (prop: string) => \`Disallowed value for "\${prop}"\`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: ${String(isFixable)},
  url: '${REPOSITORY_URL}/blob/main/src/rules/${names.ruleName}/README.md',
};
`;
}

function getRuleTemplate({ isFixable, names }: TemplateOptions): string {
  const fix = isFixable
    ? `
        fix: () => {
          // TODO: change the node so the problem no longer applies
        },`
    : '';

  return `import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  findKeywords,
  getValueEnd,
  getValueOffset,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

/**
 * TODO: one sentence on what this rule enforces, and why.
 *
 * Reports:
 * - TODO: each pattern this rule reports
 *
 * Allows:
 * - TODO: valid code that looks similar and is deliberately not reported
 */
export const ${names.camelName}: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    // TODO: walk only the properties the rule reads
    root.walkDecls(/^color$/i, (decl) => {
      // TODO: skip each value the rule allows, or can't read (RULE-04)
      if (findKeywords(decl)?.join(' ') !== 'todo') {
        return;
      }

      report({
        endIndex: getValueEnd(decl),${fix}
        index: getValueOffset(decl),
        message: messages.rejected,
        messageArgs: [decl.prop],
        node: decl,
        result,
        ruleName: name,
      });
    });
  },
  messages,
  meta,
  name,
});
`;
}

function getTestTemplate({ isFixable }: TemplateOptions): string {
  const fix = isFixable ? '\n  fix: true,' : '';
  const fixed = isFixable ? "\n    //   fixed: 'a { color: blue; }'," : '';

  return `import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],${fix}
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: 'a { color: red; }',
      description: 'TODO: describe why this passes',
    },
  ],

  reject: [
    // TODO: add failing cases:
    // {
    //   code: 'a { color: «red»; }',
    //   description: 'why this fails',${fixed}
    //   message: messages.rejected('color'),
    // },
  ],
});

// TODO: one reject case with exactly one problem. A rule with an \`ignore\`
// option also gives \`ignore\`: the text it compares, such as the selector. A
// rule with on/off options gives \`toggles\`: code with one problem for each.
testStandardOptions({
  reject: {
    code: 'a { color: red; }',
    message: messages.rejected('color'),
  },
  ruleName: name,
});

// TODO: the same examples as a selector and its declarations. A rule that
// pairs declarations gives \`pair: [trigger, requirement]\` instead.
testNesting({
  accept: { body: 'color: red', selector: 'a' },
  reject: { body: 'color: red', selector: 'a' },
  ruleName: name,
});
`;
}

function getReadmeTemplate({ isFixable, names }: TemplateOptions): string {
  const autofix = isFixable
    ? `
## Autofix

TODO: what \`--fix\` changes, in a sentence.

❌ Before

\`\`\`css
/* TODO */
\`\`\`

✅ After

\`\`\`css
/* TODO */
\`\`\`
`
    : '';

  return `---
title: ${names.ruleName}
description: TODO, one short sentence that also goes in the table of rules.
instruction: TODO, what to write, for the skill agents follow.
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# ${names.ruleName}

TODO: the same sentence as the description.

<!-- generated:rule -->
<!-- /generated -->

## Why It Matters

TODO: who runs into this, what they see, and how the fix helps.

## Options

### \`true\`

\`\`\`json
{
  "rules": {
    "${names.fullName}": true
  }
}
\`\`\`

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as \`severity\`.

## Examples

### ❌ Failing Examples

\`\`\`css
/* TODO */
\`\`\`

### ✅ Passing Examples

\`\`\`css
/* TODO */
\`\`\`
${autofix}
## Browser Support

TODO: since when every major browser supports what the rule asks for.

## References

- TODO: MDN, the specification, and WCAG where it applies
`;
}

function isRuleImport(line: string): boolean {
  return line.includes("from './rules/");
}

// Sorts by module path, matching `import-x/order`
function getImportPath(line: string): string {
  return line.slice(line.indexOf("'"));
}

// Adds the rule's import and plugin to `src/index.ts`, keeping both sorted
function registerRule({ camelName, ruleName }: RuleNames): void {
  const lines = readFileSync(ENTRY_FILE, 'utf8').split('\n');
  const firstImportIndex = lines.findIndex(isRuleImport);
  const imports = [
    ...lines.filter(isRuleImport),
    `import { ${camelName}Plugin } from './rules/${ruleName}';`,
  ].sort((first, second) =>
    getImportPath(first).localeCompare(getImportPath(second)),
  );
  const updatedLines = lines.filter((line) => !isRuleImport(line));

  updatedLines.splice(firstImportIndex, 0, ...imports);

  const startIndex = updatedLines.indexOf('const plugins: Plugin[] = [');
  const endIndex = updatedLines.indexOf('];', startIndex);

  if (firstImportIndex === -1 || startIndex === -1 || endIndex === -1) {
    throw new Error(
      'Could not find the rule imports and plugin array in src/index.ts',
    );
  }

  const entries = [
    ...updatedLines.slice(startIndex + 1, endIndex),
    `  ${camelName}Plugin,`,
  ].sort((first, second) => first.localeCompare(second));

  updatedLines.splice(startIndex + 1, endIndex - startIndex - 1, ...entries);
  writeFileSync(ENTRY_FILE, updatedLines.join('\n'));
}

function scaffoldRule(): void {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { fixable: { default: false, type: 'boolean' } },
  });
  const [ruleName] = positionals;

  if (ruleName === undefined || !RULE_NAME_PATTERN.test(ruleName)) {
    throw new Error(
      'Usage: npm run scaffold:rule -- <rule-name> [--fixable]\n' +
        'The name must be kebab-case and start with "no-" or "require-".',
    );
  }

  const ruleDir = join(RULES_DIR, ruleName);

  if (existsSync(ruleDir)) {
    throw new Error(`The rule "${ruleName}" already exists`);
  }

  const names: RuleNames = {
    camelName: toCamelCase(ruleName),
    fullName: `defensive-css/${ruleName}`,
    ruleName,
  };
  const options: TemplateOptions = { isFixable: values.fixable, names };
  const files = {
    'index.ts': getIndexTemplate(names),
    'meta.ts': getMetaTemplate(options),
    'README.md': getReadmeTemplate(options),
    'rule.test.ts': getTestTemplate(options),
    'rule.ts': getRuleTemplate(options),
  };

  mkdirSync(ruleDir);

  const createdPaths = Object.entries(files).map(([fileName, contents]) => {
    const filePath = join(ruleDir, fileName);

    writeFileSync(filePath, contents);

    return filePath;
  });

  registerRule(names);
  execFileSync('npx', ['prettier', '--write', ...createdPaths, ENTRY_FILE], {
    cwd: ROOT,
    stdio: 'ignore',
  });

  process.stdout.write(
    [
      `Created ${names.fullName}:`,
      ...createdPaths.map((filePath) => `  ${relative(ROOT, filePath)}`),
      '  registered in src/index.ts',
      '',
      'Next: write failing tests in rule.test.ts, implement rule.ts,',
      'fill in README.md, run `npm run docs:update`, then decide whether a',
      'preset should enable it.',
      '',
    ].join('\n'),
  );
}

try {
  scaffoldRule();
} catch (unknownError) {
  process.stderr.write(
    `${unknownError instanceof Error ? unknownError.message : String(unknownError)}\n`,
  );
  process.exitCode = 1;
}
