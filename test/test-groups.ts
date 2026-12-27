/**
 * Sorts a test run into the rows the test reporter prints and the run history
 * records: one row per rule, then one per shared group of tests, such as the
 * nesting matrix or a parser.
 */

import type { TestCase, TestModule } from 'vitest/node';

export interface TestGroup {
  durationMs: number;
  failed: number;
  /** Whether the row is one rule's own tests, rather than a shared group */
  isRule: boolean;
  name: string;
  tests: number;
}

/** Shared groups, in the order they are printed after the rules */
const GROUP_NAMES = [
  'Conformance',
  'Documentation',
  'Nesting matrix',
  'SCSS parser',
  'Less parser',
  'Library',
  'Utilities',
] as const;

type GroupName = (typeof GROUP_NAMES)[number];

/** A rule's test file, such as `src/rules/require-flex-wrap/rule.test.ts` */
const ruleTestPattern = /^src\/rules\/([\w-]+)\//;

function getSuiteNames(testCase: TestCase): string[] {
  const names: string[] = [];
  let { parent } = testCase;

  while (parent.type === 'suite') {
    names.push(parent.name);
    ({ parent } = parent);
  }

  return names;
}

// `testNesting()` and the adapter's `parsers` option name their suites, and
// those tests run inside each rule's file
function findGroupName(testCase: TestCase): GroupName | undefined {
  const suiteNames = getSuiteNames(testCase);
  const path = testCase.module.relativeModuleId;

  if (suiteNames.some((name) => name.endsWith(' nesting'))) {
    return 'Nesting matrix';
  }

  if (suiteNames.includes('scss parser')) {
    return 'SCSS parser';
  }

  if (suiteNames.includes('less parser')) {
    return 'Less parser';
  }

  if (ruleTestPattern.test(path)) {
    return undefined;
  }

  if (path === 'test/conformance.test.ts') {
    return 'Conformance';
  }

  if (path === 'test/docs.test.ts') {
    return 'Documentation';
  }

  return path.startsWith('src/lib/') ? 'Library' : 'Utilities';
}

export function getTestGroups(testModules: readonly TestModule[]): TestGroup[] {
  const groups = new Map<string, TestGroup>();

  for (const testModule of testModules) {
    for (const testCase of testModule.children.allTests()) {
      const { state } = testCase.result();

      // A skipped or pending test didn't run, so it adds nothing to a row
      if (state !== 'passed' && state !== 'failed') {
        continue;
      }

      const groupName = findGroupName(testCase);
      const name =
        groupName ??
        ruleTestPattern.exec(testModule.relativeModuleId)?.[1] ??
        testModule.relativeModuleId;
      const group = groups.get(name) ?? {
        durationMs: 0,
        failed: 0,
        isRule: groupName === undefined,
        name,
        tests: 0,
      };

      group.tests += 1;
      group.failed += state === 'failed' ? 1 : 0;
      group.durationMs += testCase.diagnostic()?.duration ?? 0;
      groups.set(name, group);
    }
  }

  const rules = [...groups.values()]
    .filter(({ isRule }) => isRule)
    .sort((first, second) => first.name.localeCompare(second.name));
  const shared = GROUP_NAMES.flatMap((name) => groups.get(name) ?? []);

  return [...rules, ...shared];
}
