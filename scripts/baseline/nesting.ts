/**
 * Records how every rule handles the nesting matrix from ROADMAP.md. Each
 * nested form is linted next to its flat equivalent, and a rule should report
 * both the same way. Pairing rules also get coverage cases with an expected
 * result.
 */

import type { Config } from 'stylelint';

import type { DeclarationPair, Seed, Syntax } from './nesting-forms.ts';
import { forms, getCoverageCases, findFormCase } from './nesting-forms.ts';
import type { Linter, Subject } from './subject.ts';
import { findRegisteredName, NAMESPACE, repositoryRequire } from './subject.ts';

type SeedKind = 'accept' | 'reject';
type FormStatus = 'crash' | 'differs' | 'equivalent' | 'not-applicable';
type Outcome = 'crash' | 'pass' | 'report';

interface SeedPair {
  accept: Seed;
  pair?: never;
  reject: Seed;
}

interface PairSeed {
  accept?: never;
  pair: DeclarationPair;
  reject?: never;
}

interface LintCount {
  count?: number;
  error?: string;
}

/** One example of each rule's reported and accepted code, taken from its tests */
const seeds: Record<string, PairSeed | SeedPair> = {
  'no-accidental-hover': {
    accept: {
      body: 'color: red',
      selector: '.btn:hover',
      wrap: '@media (hover: hover)',
    },
    reject: { body: 'color: red', selector: '.btn:hover' },
  },
  'no-fixed-sizes': {
    accept: {
      body: 'width: 10rem',
      selector: '.class',
      wrap: '@media (min-width: 125rem)',
    },
    reject: {
      body: 'width: 10px',
      selector: '.class',
      wrap: '@media (min-width: 125px) and (max-width: 500px)',
    },
  },
  'no-list-style-none': {
    accept: { body: 'list-style-type: ""', selector: '.class' },
    reject: { body: 'list-style: none', selector: 'ul' },
  },
  'no-mixed-vendor-prefixes': {
    accept: {
      body: 'color: #222',
      selector: 'input::-webkit-input-placeholder',
    },
    reject: {
      body: 'color: #222',
      selector: 'input::-webkit-input-placeholder, input::-moz-placeholder',
    },
  },
  'no-unsafe-fluid-font-size': {
    accept: { body: 'font-size: 1.5rem', selector: '.title' },
    reject: { body: 'font-size: clamp(10px, 5vw, 50px)', selector: '.title' },
  },
  'no-unsafe-will-change': {
    accept: { body: 'will-change: auto', selector: 'div' },
    reject: {
      body: 'will-change: transform, opacity, perspective',
      selector: 'div',
    },
  },
  'no-user-select-none': {
    accept: { body: 'user-select: auto', selector: '.class' },
    reject: { body: 'user-select: none', selector: '.class' },
  },
  'require-at-layer': {
    accept: { body: 'color: red', selector: 'div', wrap: '@layer components' },
    reject: { body: 'color: red', selector: 'div' },
  },
  'require-background-repeat': {
    pair: [
      'background-image: url("image.jpg")',
      'background-repeat: no-repeat',
    ],
  },
  'require-custom-property-fallback': {
    accept: { body: 'color: var(--primary-color, blue)', selector: '.class' },
    reject: { body: 'color: var(--primary-color)', selector: '.class' },
  },
  'require-dynamic-viewport-height': {
    accept: { body: 'height: 100dvh', selector: '.class' },
    reject: { body: 'height: 100vh', selector: '.class' },
  },
  'require-flex-wrap': { pair: ['display: flex', 'flex-wrap: wrap'] },
  'require-focus-visible': {
    accept: { body: 'outline: 2px solid blue', selector: '.btn:focus-visible' },
    reject: { body: 'outline: 2px solid blue', selector: '.btn:focus' },
  },
  'require-forced-colors-focus': {
    accept: {
      body: 'outline: 2px solid transparent; box-shadow: 0 0 0 2px blue',
      selector: '.btn:focus-visible',
    },
    reject: {
      body: 'outline: none; box-shadow: 0 0 0 2px blue',
      selector: '.btn:focus-visible',
    },
  },
  'require-grid-minmax': {
    accept: {
      body: 'display: grid; grid-template-columns: subgrid',
      selector: '.class',
    },
    reject: {
      body: 'display: grid; grid-template-columns: 1fr 250px',
      selector: '.class',
    },
  },
  'require-named-grid-lines': {
    accept: {
      body: 'grid-template-columns: [start] 1fr [end]',
      selector: '.class',
    },
    reject: { body: 'grid-template-columns: 1fr 2fr', selector: '.class' },
  },
  'require-overscroll-behavior': {
    pair: ['overflow: auto', 'overscroll-behavior: contain'],
  },
  'require-prefers-reduced-motion': {
    accept: {
      body: 'transition: all 0.3s',
      selector: '.box',
      wrap: '@media (prefers-reduced-motion: no-preference)',
    },
    reject: { body: 'transition: all 0.3s', selector: '.box' },
  },
  'require-pure-selectors': {
    accept: { body: 'color: red', selector: '.class' },
    reject: { body: 'color: red', selector: 'div' },
  },
  'require-scrollbar-gutter': {
    pair: ['overflow: auto', 'scrollbar-gutter: stable'],
  },
  'require-system-font-fallback': {
    accept: {
      body: 'font-family: "Fira Sans", sans-serif',
      selector: '.heading',
    },
    reject: { body: 'font-family: "Fira Sans"', selector: '.heading' },
  },
};

// Absolute paths, because Stylelint resolves a module name from its own
// location, which is a temporary folder for a published version
const syntaxModules: Record<Syntax, string | undefined> = {
  css: undefined,
  less: repositoryRequire.resolve('postcss-less'),
  scss: repositoryRequire.resolve('postcss-scss'),
};

interface LintCaseOptions {
  code: string;
  linter: Linter;
  plugins: Config['plugins'];
  ruleName: string;
  syntax: Syntax;
}

async function getLintCount({
  code,
  linter,
  plugins,
  ruleName,
  syntax,
}: LintCaseOptions): Promise<LintCount> {
  try {
    const { results } = await linter.lint({
      code,
      config: { plugins, rules: { [ruleName]: true } },
      customSyntax: syntaxModules[syntax],
    });
    const warnings = results[0]?.warnings ?? [];
    const syntaxError = warnings.find(
      (warning) => warning.rule === 'CssSyntaxError',
    );

    if (syntaxError) {
      return { error: `Syntax error: ${syntaxError.text}` };
    }

    return {
      count: warnings.filter((warning) => warning.rule === ruleName).length,
    };
  } catch (unknownError) {
    return {
      error:
        unknownError instanceof Error
          ? unknownError.message.split('\n')[0]
          : String(unknownError),
    };
  }
}

function getSeedList(ruleSeeds: PairSeed | SeedPair): [SeedKind, Seed][] {
  if (ruleSeeds.pair) {
    const [trigger, requirement] = ruleSeeds.pair;

    return [
      ['reject', { body: trigger, selector: '.a' }],
      ['accept', { body: `${trigger}; ${requirement}`, selector: '.a' }],
    ];
  }

  return [
    ['reject', ruleSeeds.reject],
    ['accept', ruleSeeds.accept],
  ];
}

function getStatus({
  flat,
  nested,
}: {
  flat: LintCount;
  nested: LintCount;
}): FormStatus {
  if (nested.error !== undefined || flat.error !== undefined) {
    return 'crash';
  }

  return flat.count === nested.count ? 'equivalent' : 'differs';
}

export async function measureNesting(subject: Subject) {
  const formResults = [];
  const coverageResults = [];

  for (const [rule, ruleSeeds] of Object.entries(seeds)) {
    const ruleName = findRegisteredName({
      plugins: subject.plugins,
      ruleName: `${NAMESPACE}/${rule}`,
    });

    if (ruleName === undefined) {
      throw new Error(`${rule} is not in ${subject.version}`);
    }

    const context = {
      linter: subject.linter,
      plugins: subject.plugins,
      ruleName,
    };

    for (const [kind, seed] of getSeedList(ruleSeeds)) {
      for (const form of forms) {
        const formCase = findFormCase({ form, seed });

        if (!formCase) {
          formResults.push({
            group: form.group,
            kind,
            label: form.label,
            rule,
            status: 'not-applicable' satisfies FormStatus,
          });
          continue;
        }

        const flat = await getLintCount({
          ...context,
          code: formCase.flat,
          syntax: form.syntax,
        });
        const nested = await getLintCount({
          ...context,
          code: formCase.nested,
          syntax: form.syntax,
        });

        formResults.push({
          error: nested.error ?? flat.error,
          flat: formCase.flat,
          flatCount: flat.count,
          group: form.group,
          kind,
          label: form.label,
          nested: formCase.nested,
          nestedCount: nested.count,
          rule,
          status: getStatus({ flat, nested }),
          syntax: form.syntax,
        });
      }
    }

    if (!ruleSeeds.pair) {
      continue;
    }

    for (const coverageCase of getCoverageCases(ruleSeeds.pair)) {
      const result = await getLintCount({
        ...context,
        code: coverageCase.code,
        syntax: 'css',
      });
      const actual: Outcome =
        result.error !== undefined ? 'crash' : result.count ? 'report' : 'pass';

      coverageResults.push({ ...coverageCase, actual, rule });
    }
  }

  return { coverage: coverageResults, forms: formResults };
}

export function toNestingSection(
  baseline: Awaited<ReturnType<typeof measureNesting>>,
): string {
  const { coverage, forms: formResults } = baseline;
  const applicable = formResults.filter(
    (result) => result.status !== 'not-applicable',
  );
  const equivalent = applicable.filter(
    (result) => result.status === 'equivalent',
  );
  const crashes = applicable.filter((result) => result.status === 'crash');
  const coverageMatches = coverage.filter(
    (result) => result.actual === result.expected,
  );
  const rules = Object.keys(seeds);

  const ruleRows = rules.map((rule) => {
    const ruleForms = applicable.filter((result) => result.rule === rule);
    const ruleCoverage = coverage.filter((result) => result.rule === rule);
    const coverageCell = ruleCoverage.length
      ? `${ruleCoverage.filter((result) => result.actual === result.expected).length} / ${ruleCoverage.length}`
      : '';

    return `| \`${rule}\` | ${ruleForms.filter((result) => result.status === 'equivalent').length} / ${ruleForms.length} | ${ruleForms.filter((result) => result.status === 'crash').length} | ${coverageCell} |`;
  });

  const differenceRows = applicable
    .filter((result) => result.status !== 'equivalent')
    .map(
      (result) =>
        `| \`${result.rule}\` | ${result.label} | ${result.kind} | ${result.flatCount ?? 'error'} | ${result.nestedCount ?? result.error ?? 'error'} |`,
    );

  const coverageRows = coverage
    .filter((result) => result.actual !== result.expected)
    .map(
      (result) =>
        `| \`${result.rule}\` | ${result.label} | ${result.expected} | ${result.actual} | ${result.reason} |`,
    );

  return `## Nesting

Each nested form is linted next to its flat equivalent, and a rule passes a form when both report the same number of problems. Pairing rules also run coverage cases, each with an expected result. Every case, with its CSS, is in \`nesting.json\`.

### Summary

| Measure | Result |
| :-- | :-- |
| Nested forms equivalent to flat | ${equivalent.length} / ${applicable.length} |
| Crashes | ${crashes.length} |
| Coverage cases correct | ${coverageMatches.length} / ${coverage.length} |

### By rule

| Rule | Equivalent forms | Crashes | Coverage |
| :-- | :-- | :-- | :-- |
${ruleRows.join('\n')}

### Forms that differ from flat

| Rule | Form | Seed | Flat problems | Nested problems |
| :-- | :-- | :-- | :-- | :-- |
${differenceRows.join('\n')}

### Coverage cases that fail

| Rule | Case | Expected | Actual | Why |
| :-- | :-- | :-- | :-- | :-- |
${coverageRows.join('\n')}
`;
}
