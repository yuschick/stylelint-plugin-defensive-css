/**
 * Structural checks over every rule and preset. AGENTS.md explains the
 * requirements.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Config, Rule } from 'stylelint';
import stylelint from 'stylelint';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import compatProblems from '../scripts/compat/expected.json';
import plugins from '../src';
import { getDocumentedOptions, readPage } from './docs-pages';
import { toRegisteredRule } from './registered-rule';

const ROOT = join(import.meta.dirname, '..');
const RULES_DIR = join(ROOT, 'src/rules');
const CONFIGS_DIR = join(ROOT, 'src/configs');
const NAMESPACE = 'defensive-css';
const PACKAGE_NAME = 'stylelint-plugin-defensive-css';
const DOCS_BASE_URL = `https://github.com/yuschick/${PACKAGE_NAME}/blob/main/src/rules`;
const REQUIRED_FILES = [
  'README.md',
  'index.ts',
  'meta.ts',
  'rule.test.ts',
  'rule.ts',
];

interface RuleContext {
  folder: string;
  reportCalls: ts.ObjectLiteralExpression[];
  rule?: Rule;
}

const ruleFolders = readdirSync(RULES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const presetFiles = readdirSync(CONFIGS_DIR)
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
  .sort();

function toRuleName(folder: string): string {
  return `${NAMESPACE}/${folder}`;
}

const registeredRules = plugins.map(toRegisteredRule);

function getPropertyName(property: ts.ObjectLiteralElementLike) {
  return property.name !== undefined &&
    (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
    ? property.name.text
    : undefined;
}

function getProperty({
  call,
  name,
}: {
  call: ts.ObjectLiteralExpression;
  name: string;
}) {
  return call.properties.find((property) => getPropertyName(property) === name);
}

function isReportCall(node: ts.Node): node is ts.CallExpression {
  if (!ts.isCallExpression(node)) {
    return false;
  }

  const callee = node.expression;

  return ts.isPropertyAccessExpression(callee)
    ? callee.name.text === 'report'
    : ts.isIdentifier(callee) && callee.text === 'report';
}

// Finds the options object of every `report()` call in the rule's source
function getReportCalls(folder: string): ts.ObjectLiteralExpression[] {
  const ruleDir = join(RULES_DIR, folder);
  const calls: ts.ObjectLiteralExpression[] = [];

  function visit(node: ts.Node) {
    if (isReportCall(node)) {
      const [options] = node.arguments;

      if (options !== undefined && ts.isObjectLiteralExpression(options)) {
        calls.push(options);
      }
    }

    ts.forEachChild(node, visit);
  }

  readdirSync(ruleDir)
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .forEach((file) => {
      const filePath = join(ruleDir, file);

      visit(
        ts.createSourceFile(
          filePath,
          readFileSync(filePath, 'utf8'),
          ts.ScriptTarget.Latest,
        ),
      );
    });

  return calls;
}

interface FindMessageKeysOptions {
  expression: ts.Expression;
  rule: Rule;
}

// The keys of `messages.<key>`, or of both branches of a condition choosing
// between two, such as one message per severity. `messages[kind]` may be any
// of the rule's messages, since TypeScript already checks that `kind` is a key
function findMessageKeys({
  expression,
  rule,
}: FindMessageKeysOptions): string[] | undefined {
  if (ts.isPropertyAccessExpression(expression)) {
    return [expression.name.text];
  }

  if (
    ts.isElementAccessExpression(expression) &&
    ts.isIdentifier(expression.expression) &&
    expression.expression.text === 'messages'
  ) {
    return Object.keys(rule.messages);
  }

  if (!ts.isConditionalExpression(expression)) {
    return undefined;
  }

  const whenTrue = findMessageKeys({
    expression: expression.whenTrue,
    rule,
  });
  const whenFalse = findMessageKeys({
    expression: expression.whenFalse,
    rule,
  });

  return whenTrue && whenFalse ? [...whenTrue, ...whenFalse] : undefined;
}

// A message must be `messages.<key>` and, when that message is a function,
// its arguments must be passed as `messageArgs`
function getMessageProblems({
  call,
  rule,
}: {
  call: ts.ObjectLiteralExpression;
  rule: Rule;
}): string[] {
  const message = getProperty({ call, name: 'message' });
  const messageKeys =
    message !== undefined && ts.isPropertyAssignment(message)
      ? findMessageKeys({ expression: message.initializer, rule })
      : undefined;

  if (messageKeys === undefined) {
    return ['report() must pass `message: messages.<key>` or `messages[key]`'];
  }

  const hasMessageArgs =
    getProperty({ call, name: 'messageArgs' }) !== undefined;

  return messageKeys
    .filter(
      (messageKey) =>
        typeof rule.messages[messageKey] === 'function' && !hasMessageArgs,
    )
    .map(
      (messageKey) =>
        `report() passing messages.${messageKey} must also pass messageArgs`,
    );
}

/** What every rule must pass. Each check returns the problems it finds. */
const CHECKS: Record<string, (context: RuleContext) => string[]> = {
  createRule: ({ folder }) =>
    /\bcreateRule[<(]/.test(
      readFileSync(join(RULES_DIR, folder, 'rule.ts'), 'utf8'),
    )
      ? []
      : ['rule.ts must make the rule with createRule()'],

  docs: getDocsProblems,

  fixable: ({ reportCalls, rule }) => {
    const hasFixCallback = reportCalls.some(
      (call) => getProperty({ call, name: 'fix' }) !== undefined,
    );
    const isFixable = rule?.meta?.fixable === true;

    return isFixable === hasFixCallback
      ? []
      : [
          `meta.fixable is ${String(isFixable)}, but a fix callback is ${hasFixCallback ? '' : 'not '}passed to report()`,
        ];
  },

  messageArgs: ({ reportCalls, rule }) =>
    rule === undefined
      ? ['the rule is not registered']
      : reportCalls.flatMap((call) => getMessageProblems({ call, rule })),

  messages: ({ rule }) =>
    Object.entries(rule?.messages ?? {}).flatMap(([messageKey, message]) =>
      messagePattern.test(toMessageText(message))
        ? []
        : [
            `messages.${messageKey} must start with "Expected" or "Disallowed", without a link or a closing period (RULE-06)`,
          ],
    ),

  nesting: ({ folder }) =>
    /^testNesting\(\{/m.test(
      readFileSync(join(RULES_DIR, folder, 'rule.test.ts'), 'utf8'),
    )
      ? []
      : ['rule.test.ts must call testNesting()'],

  options: ({ folder }) => getOptionsProblems(folder),

  order: ({ folder }) => getOrderProblems(folder),

  scope: ({ folder }) => getScopeProblems(folder),

  standardOptions: ({ folder }) => getStandardOptionsProblems(folder),

  url: ({ folder, rule }) => {
    const expectedUrl = `${DOCS_BASE_URL}/${folder}/README.md`;

    return rule?.meta?.url === expectedUrl
      ? []
      : [`meta.url must be ${expectedUrl}`];
  },
};

// The sections of a rule's page, in the order of the `write-rule-docs` skill.
// Only a rule with an autofix shows one, and "Good to Know" is optional
function getDocsProblems({ folder, rule }: RuleContext): string[] {
  const { blocks, frontMatter, headings } = readPage(
    `src/rules/${folder}/README.md`,
  );
  const sections = [
    folder,
    'Why It Matters',
    'Options',
    '`true`',
    'Examples',
    '❌ Failing Examples',
    '✅ Passing Examples',
    ...(rule?.meta?.fixable ? ['Autofix'] : []),
    ...(headings.includes('Good to Know') ? ['Good to Know'] : []),
    'Browser Support',
    'References',
  ];
  const found = headings.filter(
    (heading) => sections.includes(heading) || heading === 'Autofix',
  );

  return [
    ...(found.join() === sections.join()
      ? []
      : [
          `README.md must have these sections in order: ${sections.join(', ')}`,
        ]),
    ...(frontMatter.title === folder &&
    frontMatter.description?.endsWith('.') &&
    frontMatter.instruction?.endsWith('.')
      ? []
      : [
          'README.md must have a `title`, a `description` and an `instruction` in front matter',
        ]),
    ...(/\bTODO\b/.test(
      readFileSync(join(RULES_DIR, folder, 'README.md'), 'utf8'),
    )
      ? ['README.md still has a TODO']
      : []),
    ...(rule?.meta?.fixable &&
    blocks.filter(({ heading }) => heading === 'Autofix').length !== 2
      ? ['README.md must show the code before and after the autofix']
      : []),
  ];
}

function parseRuleFile(folder: string): ts.SourceFile {
  const filePath = join(RULES_DIR, folder, 'rule.ts');

  return ts.createSourceFile(
    filePath,
    readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
}

// The rule's page describes exactly the options in `possibleOptions`, which
// `rules.json` relies on
function getOptionsProblems(folder: string): string[] {
  const accepted = parseRuleFile(folder)
    .statements.filter(ts.isVariableStatement)
    .flatMap(({ declarationList }) => [...declarationList.declarations])
    .filter((declaration) => declaration.name.getText() === 'possibleOptions')
    .flatMap(({ initializer }) =>
      initializer !== undefined && ts.isObjectLiteralExpression(initializer)
        ? initializer.properties.map((property) => getPropertyName(property))
        : [],
    )
    .sort();
  const documented = getDocumentedOptions(
    readPage(`src/rules/${folder}/README.md`),
  ).sort();

  return documented.join() === accepted.join()
    ? []
    : [
        `README.md describes the options "${documented.join(', ')}", but rule.ts accepts "${accepted.join(', ')}"`,
      ];
}

/**
 * A message in the form of RULE-06, such as `Expected a fallback in "x"`, but
 * not one with a link or a closing period. Stylelint adds the rule's name.
 */
const messagePattern =
  /^(?:Disallowed|Expected) (?!.*https?:).*[^.] \(defensive-css\/[\w-]+\)$/;

// The text of a message, with a placeholder for each argument
function toMessageText(message: Rule['messages'][string]): string {
  return typeof message === 'function'
    ? message(...Array.from({ length: message.length || 3 }, () => 'x'))
    : message;
}

/**
 * The body of the TSDoc comment directly above `export const <name>: Rule`,
 * but not a comment separated from it by other code
 */
const scopeCommentPattern =
  /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export const \w+: Rule\b/;

// RULE-01: a summary, then the "Reports:" and "Allows:" lists
function getScopeProblems(folder: string): string[] {
  const source = readFileSync(join(RULES_DIR, folder, 'rule.ts'), 'utf8');
  const comment = scopeCommentPattern.exec(source)?.[1];

  if (comment === undefined) {
    return ['the exported rule has no scope comment'];
  }

  const summary = comment.split(/^\s*\* Reports:/m)[0]?.replace(/[\s*]/g, '');

  return [
    ...(summary ? [] : ['the scope comment has no summary']),
    ...(/^\s*\* Reports:$/m.test(comment)
      ? []
      : ['the scope comment has no "Reports:" list']),
    ...(/^\s*\* Allows:$/m.test(comment)
      ? []
      : ['the scope comment has no "Allows:" list']),
  ];
}

// The parts of `rule.ts`, in the order AGENTS.md gives
const ruleFileParts = [
  'imports',
  '`report`',
  '`SecondaryOptions`',
  '`possibleOptions`',
  'other types and constants',
  'the exported rule',
  'functions only the rule calls',
];

function getDeclaredName(statement: ts.Statement): string {
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations[0]?.name.getText() ?? '';
  }

  return ts.isInterfaceDeclaration(statement) ? statement.name.text : '';
}

// Where a statement of `rule.ts` belongs in `ruleFileParts`
function getPartIndex(statement: ts.Statement): number {
  if (ts.isImportDeclaration(statement)) {
    return 0;
  }

  if (ts.isFunctionDeclaration(statement)) {
    return 6;
  }

  if (
    ts.isVariableStatement(statement) &&
    statement.modifiers?.some(
      ({ kind }) => kind === ts.SyntaxKind.ExportKeyword,
    )
  ) {
    return 5;
  }

  const parts = ['{ report }', 'SecondaryOptions', 'possibleOptions'];
  const namedIndex = parts.indexOf(getDeclaredName(statement));

  return namedIndex === -1 ? 4 : namedIndex + 1;
}

// The same order in every `rule.ts`. The options type of a function sits with
// it, after the rule
function getOrderProblems(folder: string): string[] {
  const { statements } = parseRuleFile(folder);
  const ruleIndex = statements.findIndex(
    (statement) => getPartIndex(statement) === 5,
  );
  const partIndexes = statements
    .filter(
      (statement, index) =>
        index < ruleIndex || !ts.isInterfaceDeclaration(statement),
    )
    .map(getPartIndex);

  return partIndexes.flatMap((partIndex, index) => {
    const previous = partIndexes[index - 1] ?? 0;

    return partIndex < previous
      ? [
          `rule.ts must have ${String(ruleFileParts[partIndex])} before ${String(ruleFileParts[previous])}`,
        ]
      : [];
  });
}

/** An `ignore` secondary option in a rule's options type, such as `ignore?: IgnorePattern[]` */
const ignoreOptionPattern = /^\s+ignore\?:/m;

/** The options of a `testStandardOptions()` call, up to its closing `});` */
const standardOptionsCallPattern = /\btestStandardOptions\(\{([\s\S]*?)^\}\);/m;

// The generated cases, with those for `ignore` and on/off options for a rule
// that has them
function getStandardOptionsProblems(folder: string): string[] {
  const testSource = readFileSync(
    join(RULES_DIR, folder, 'rule.test.ts'),
    'utf8',
  );
  const call = standardOptionsCallPattern.exec(testSource)?.[1];

  if (call === undefined) {
    return ['rule.test.ts must call testStandardOptions()'];
  }

  const ruleSource = readFileSync(join(RULES_DIR, folder, 'rule.ts'), 'utf8');

  return [
    ...(ignoreOptionPattern.test(ruleSource) && !/^\s+ignore:/m.test(call)
      ? [
          'testStandardOptions() must give `ignore`, because the rule has the option',
        ]
      : []),
    ...(/\bisToggleOption\b/.test(ruleSource) && !/^\s+toggles:/m.test(call)
      ? [
          'testStandardOptions() must give `toggles`, because the rule uses isToggleOption()',
        ]
      : []),
  ];
}

function hasDefaultConfig(module: unknown): module is { default: Config } {
  return typeof module === 'object' && module !== null && 'default' in module;
}

describe('rule registration', () => {
  it('registers exactly one plugin for every rule folder', () => {
    expect(registeredRules.map(({ ruleName }) => ruleName).sort()).toEqual(
      ruleFolders.map(toRuleName),
    );
  });

  it('reports every rule in the packed package test', () => {
    const reportedRules = new Set(compatProblems.map(({ rule }) => rule));

    expect(
      ruleFolders.map(toRuleName).filter((name) => !reportedRules.has(name)),
      'Add CSS each rule reports to scripts/compat/fixture.css, and run `npm run test:compat -- --update`',
    ).toEqual([]);
  });
});

describe.each(ruleFolders)('%s', (folder) => {
  const rule = registeredRules.find(
    ({ ruleName }) => ruleName === toRuleName(folder),
  )?.rule;

  it('has the required files', () => {
    expect(
      REQUIRED_FILES.filter(
        (file) => !existsSync(join(RULES_DIR, folder, file)),
      ),
    ).toEqual([]);
  });

  it('reports problems through report()', () => {
    expect(getReportCalls(folder)).not.toEqual([]);
  });

  it.each(Object.entries(CHECKS))(
    'passes the "%s" check',
    (_check, getProblems) => {
      const problems = getProblems({
        folder,
        reportCalls: getReportCalls(folder),
        rule,
      });

      expect(problems, problems.join('\n')).toEqual([]);
    },
  );
});

async function getPreset(file: string): Promise<Config> {
  const module: unknown = await import(join(CONFIGS_DIR, file));

  if (!hasDefaultConfig(module)) {
    throw new TypeError(`${file} has no default export`);
  }

  return module.default;
}

describe.each(presetFiles)('preset %s', (file) => {
  it('loads this plugin and references only its existing rules', async () => {
    const { plugins: presetPlugins, rules = {} } = await getPreset(file);
    const ruleNames = ruleFolders.map(toRuleName);

    expect(presetPlugins).toEqual([PACKAGE_NAME]);
    expect(
      Object.keys(rules).filter((ruleName) => !ruleNames.includes(ruleName)),
    ).toEqual([]);
  });

  it('configures every rule with valid options', async () => {
    // The source plugins stand in for the package name the preset loads
    const output = await stylelint.lint({
      code: 'a { color: red; }',
      config: { ...(await getPreset(file)), plugins },
    });

    expect(
      output.results.flatMap(({ invalidOptionWarnings }) =>
        invalidOptionWarnings.map(({ text }) => text),
      ),
    ).toEqual([]);
  });
});
