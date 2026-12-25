/**
 * Structural checks over every rule and preset. AGENTS.md explains the
 * requirements, and the exemption lists below explain the exceptions.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Config, Plugin, Rule } from 'stylelint';
import stylelint from 'stylelint';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import plugins from '../src';

const ROOT = join(import.meta.dirname, '..');
const RULES_DIR = join(ROOT, 'src/rules');
const CONFIGS_DIR = join(ROOT, 'src/configs');
const NAMESPACE = 'defensive-css';
const PACKAGE_NAME = 'stylelint-plugin-defensive-css';
const DOCS_BASE_URL = `https://github.com/yuschick/${PACKAGE_NAME}/blob/main/src/rules`;
const REQUIRED_FILES = ['index.ts', 'meta.ts', 'rule.test.ts', 'rule.ts'];

type CheckName =
  | 'createRule'
  | 'docs'
  | 'fixable'
  | 'messageArgs'
  | 'scope'
  | 'standardOptions'
  | 'url';

const CHECK_NAMES: CheckName[] = [
  'createRule',
  'docs',
  'fixable',
  'messageArgs',
  'scope',
  'standardOptions',
  'url',
];

/**
 * Rules that predate a check, until the milestone that brings them into line.
 * These lists may only shrink: a new rule is never added, and the check fails
 * when an exempted rule starts passing, so it must then be removed.
 */
const EXEMPTIONS: Record<CheckName, string[]> = {
  createRule: [],
  // Milestone 5 writes every rule's README.md
  docs: [
    'no-accidental-hover',
    'no-fixed-sizes',
    'no-list-style-none',
    'no-mixed-vendor-prefixes',
    'no-unsafe-clamp-font-size',
    'no-unsafe-will-change',
    'no-user-select-none',
    'require-at-layer',
    'require-background-repeat',
    'require-custom-property-fallback',
    'require-dynamic-viewport-height',
    'require-flex-wrap',
    'require-focus-visible',
    'require-forced-colors-focus',
    'require-grid-minmax',
    'require-named-grid-lines',
    'require-overscroll-behavior',
    'require-prefers-reduced-motion',
    'require-pure-selectors',
    'require-scrollbar-gutter',
    'require-system-font-fallback',
  ],
  fixable: [],
  messageArgs: [],
  // Milestone 4 states each rule's scope as it is audited (RULE-01)
  scope: [
    'no-fixed-sizes',
    'no-list-style-none',
    'no-mixed-vendor-prefixes',
    'no-unsafe-clamp-font-size',
    'no-unsafe-will-change',
    'no-user-select-none',
    'require-at-layer',
    'require-background-repeat',
    'require-dynamic-viewport-height',
    'require-forced-colors-focus',
    'require-named-grid-lines',
    'require-overscroll-behavior',
    'require-prefers-reduced-motion',
    'require-scrollbar-gutter',
    'require-system-font-fallback',
  ],
  // Milestone 4 decides each case in the rule's audit
  standardOptions: [
    // Its message changes with its severity, which Stylelint's rules never do
    'no-fixed-sizes',
    // Its `ignore` lists property names, without Stylelint's `/regex/` convention
    'no-unsafe-will-change',
    // Its default severity is `warning` for some properties
    'require-dynamic-viewport-height',
  ],
  url: [],
};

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

function getRegisteredRule(plugin: Plugin): { rule: Rule; ruleName: string } {
  if ('ruleName' in plugin) {
    return plugin;
  }

  if (plugin.default === undefined) {
    throw new TypeError('A registered plugin has no rule');
  }

  return plugin.default;
}

const registeredRules = plugins.map(getRegisteredRule);

function getPropertyName(property: ts.ObjectLiteralElementLike) {
  return property.name !== undefined && ts.isIdentifier(property.name)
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

// The keys of `messages.<key>`, or of both branches of a condition choosing
// between two, such as one message per severity
function findMessageKeys(expression: ts.Expression): string[] | undefined {
  if (ts.isPropertyAccessExpression(expression)) {
    return [expression.name.text];
  }

  if (!ts.isConditionalExpression(expression)) {
    return undefined;
  }

  const whenTrue = findMessageKeys(expression.whenTrue);
  const whenFalse = findMessageKeys(expression.whenFalse);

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
      ? findMessageKeys(message.initializer)
      : undefined;

  if (messageKeys === undefined) {
    return ['report() must pass `message: messages.<key>`'];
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

const CHECKS: Record<CheckName, (context: RuleContext) => string[]> = {
  createRule: ({ folder }) =>
    /\bcreateRule[<(]/.test(
      readFileSync(join(RULES_DIR, folder, 'rule.ts'), 'utf8'),
    )
      ? []
      : ['rule.ts must make the rule with createRule()'],

  docs: ({ folder }) =>
    existsSync(join(RULES_DIR, folder, 'README.md'))
      ? []
      : ['README.md is missing'],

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

  scope: ({ folder }) => getScopeProblems(folder),

  standardOptions: ({ folder }) => getStandardOptionsProblems(folder),

  url: ({ folder, rule }) => {
    const expectedUrl = `${DOCS_BASE_URL}/${folder}/README.md`;

    return rule?.meta?.url === expectedUrl
      ? []
      : [`meta.url must be ${expectedUrl}`];
  },
};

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

/** An `ignore` secondary option in a rule's options type, such as `ignore?: IgnorePattern[]` */
const ignoreOptionPattern = /^\s+ignore\?:/m;

/** The options of a `testStandardOptions()` call, up to its closing `});` */
const standardOptionsCallPattern = /\btestStandardOptions\(\{([\s\S]*?)^\}\);/m;

// The generated cases, with `ignore` cases for a rule that has the option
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

  return ignoreOptionPattern.test(ruleSource) && !/^\s+ignore:/m.test(call)
    ? [
        'testStandardOptions() must give `ignore`, because the rule has the option',
      ]
    : [];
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

  it.each(CHECK_NAMES)('only exempts existing rules from "%s"', (check) => {
    expect(
      EXEMPTIONS[check].filter((folder) => !ruleFolders.includes(folder)),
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

  it.each(CHECK_NAMES)('passes the "%s" check', (check) => {
    const problems = CHECKS[check]({
      folder,
      reportCalls: getReportCalls(folder),
      rule,
    });

    if (EXEMPTIONS[check].includes(folder)) {
      expect(
        problems,
        `${folder} now passes "${check}", so remove it from EXEMPTIONS.${check}`,
      ).not.toEqual([]);

      return;
    }

    expect(problems, problems.join('\n')).toEqual([]);
  });

  it.todo('is registered with the nesting test suite from Milestone 3');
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
