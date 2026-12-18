/**
 * Records how every rule handles the nesting matrix from ROADMAP.md. Each
 * nested form is linted next to its flat equivalent, and a rule should report
 * both the same way. Pairing rules also get coverage cases with an expected
 * result.
 */

import type { Config } from 'stylelint';

import type { Linter, Subject } from './subject.ts';
import { NAMESPACE, repositoryRequire } from './subject.ts';

type Syntax = 'css' | 'less' | 'scss';
type FormGroup = 'guard' | 'native' | 'preprocessor';
type SeedKind = 'accept' | 'reject';
type FormStatus = 'crash' | 'differs' | 'equivalent' | 'not-applicable';
type Outcome = 'crash' | 'pass' | 'report';

interface Seed {
  body: string;
  selector: string;
  /** An at-rule prelude the rule is wrapped in, such as `@media (hover: hover)` */
  wrap?: string;
}

interface SeedPair {
  accept: Seed;
  pair?: never;
  reject: Seed;
}

/** A pairing rule's trigger and requirement declarations */
interface DeclarationPair {
  accept?: never;
  pair: [trigger: string, requirement: string];
  reject?: never;
}

interface FormCase {
  flat: string;
  nested: string;
}

interface Form {
  build: (seed: Seed) => FormCase | undefined;
  group: FormGroup;
  label: string;
  syntax: Syntax;
}

interface CoverageCase {
  code: string;
  expected: Exclude<Outcome, 'crash'>;
  label: string;
  reason: string;
}

interface LintCount {
  count?: number;
  error?: string;
}

/** One example of each rule's reported and accepted code, taken from its tests */
const seeds: Record<string, DeclarationPair | SeedPair> = {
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
  'no-unsafe-clamp-font-size': {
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

/** The trailing pseudo-classes of a selector, such as `:hover` in `.btn:hover`, but not `.btn` */
const trailingPseudoPattern = /^(.+?)((?::{1,2}[\w-]+(?:\([^)]*\))?)+)$/;

/** A leading class name, such as `.btn` in `.btn:hover`, but not `div` */
const leadingClassPattern = /^\.[\w-]+/;

function getSelectorItems(selector: string): string[] {
  return selector.split(/,\s*/);
}

function toEachItem({
  selector,
  transform,
}: {
  selector: string;
  transform: (item: string) => string;
}): string {
  return getSelectorItems(selector).map(transform).join(', ');
}

function findPseudoSplit(
  selector: string,
): [head: string, pseudo: string] | undefined {
  const match =
    getSelectorItems(selector).length === 1
      ? trailingPseudoPattern.exec(selector)
      : null;

  return match?.[1] !== undefined && match[2] !== undefined
    ? [match[1], match[2]]
    : undefined;
}

function findLeadingClass(
  selector: string,
): [className: string, rest: string] | undefined {
  const className = leadingClassPattern.exec(selector)?.[0];

  return className !== undefined && getSelectorItems(selector).length === 1
    ? [className, selector.slice(className.length)]
    : undefined;
}

function isCompoundable(selector: string): boolean {
  return getSelectorItems(selector).every((item) => /^[.:#[]/.test(item));
}

/** Every form in the nesting matrix, each paired with its flat equivalent */
const forms: Form[] = [
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `.p { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } }`,
    }),
    group: 'native',
    label: 'Explicit `& .b`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) =>
      isCompoundable(selector)
        ? {
            flat: `${toEachItem({ selector, transform: (item) => `.p${item}` })} { ${body} }`,
            nested: `.p { ${toEachItem({ selector, transform: (item) => `&${item}` })} { ${body} } }`,
          }
        : undefined,
    group: 'native',
    label: 'Compound `&.b`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `.p { ${selector} { ${body} } }`,
    }),
    group: 'native',
    label: 'Implicit `.a { .b {} }`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `${item} .p` })} { ${body} }`,
      nested: `.p { ${toEachItem({ selector, transform: (item) => `${item} &` })} { ${body} } }`,
    }),
    group: 'native',
    label: 'Parent after `.b &`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => {
      const split = findPseudoSplit(selector);

      return split
        ? {
            flat: `${selector} { ${body} }`,
            nested: `${split[0]} { &${split[1]} { ${body} } }`,
          }
        : undefined;
    },
    group: 'native',
    label: 'Pseudo-class nested `.b { &:hover {} }`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${getSelectorItems(selector)
        .flatMap((item) => [`.p ${item}`, `.q ${item}`])
        .join(', ')} { ${body} }`,
      nested: `.p, .q { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } }`,
    }),
    group: 'native',
    label: 'Parent list `.p, .q { & .b {} }`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `:is(.p) ${item}` })} { ${body} }`,
      nested: `.p { ${toEachItem({ selector, transform: (item) => `:is(&) ${item}` })} { ${body} } }`,
    }),
    group: 'native',
    label: '`&` inside `:is()`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p .q ${item}` })} { ${body} }`,
      nested: `.p { .q { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } } }`,
    }),
    group: 'native',
    label: 'Two levels deep',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `@media (min-width: 1px) { ${selector} { ${body} } }`,
      nested: `${selector} { @media (min-width: 1px) { ${body} } }`,
    }),
    group: 'native',
    label: '`@media` inside a rule',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `@supports (display: grid) { ${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} } }`,
      nested: `.p { @supports (display: grid) { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } } }`,
    }),
    group: 'native',
    label: 'Rule, `@supports`, then `&`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `@container (min-width: 1px) { ${selector} { ${body} } }`,
      nested: `${selector} { @container (min-width: 1px) { ${body} } }`,
    }),
    group: 'native',
    label: '`@container` inside a rule',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `@layer nested { ${selector} { ${body} } }`,
      nested: `${selector} { @layer nested { ${body} } }`,
    }),
    group: 'native',
    label: '`@layer` inside a rule',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `@scope (.p) { ${selector} { ${body} } }`,
    }),
    group: 'native',
    label: '`@scope`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `@scope (.p) { ${toEachItem({ selector, transform: (item) => `:scope ${item}` })} { ${body} } }`,
    }),
    group: 'native',
    label: '`@scope` with `:scope`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `${item} .p` })} { ${body} }`,
      nested: `.p { @nest ${toEachItem({ selector, transform: (item) => `${item} &` })} { ${body} } }`,
    }),
    group: 'native',
    label: 'Legacy `@nest`',
    syntax: 'css',
  },
  {
    build: ({ body, selector, wrap }) =>
      wrap
        ? {
            flat: `${wrap} { ${selector} { ${body} } }`,
            nested: `${selector} { ${wrap} { ${body} } }`,
          }
        : undefined,
    group: 'guard',
    label: 'Condition inside the rule',
    syntax: 'css',
  },
  {
    build: ({ body, selector, wrap }) => {
      const split = findPseudoSplit(selector);

      return wrap && split
        ? {
            flat: `${wrap} { ${selector} { ${body} } }`,
            nested: `${split[0]} { ${wrap} { &${split[1]} { ${body} } } }`,
          }
        : undefined;
    },
    group: 'guard',
    label: 'Condition inside the rule, pseudo-class nested',
    syntax: 'css',
  },
  {
    build: ({ body, selector, wrap }) => {
      const split = findPseudoSplit(selector);

      return wrap && split
        ? {
            flat: `${wrap} { ${selector} { ${body} } }`,
            nested: `${wrap} { ${split[0]} { &${split[1]} { ${body} } } }`,
          }
        : undefined;
    },
    group: 'guard',
    label: 'Condition outside, pseudo-class nested',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => {
      const split = findLeadingClass(selector);

      return split
        ? {
            flat: `${split[0]}__el${split[1]} { ${body} }`,
            nested: `${split[0]} { &__el${split[1]} { ${body} } }`,
          }
        : undefined;
    },
    group: 'preprocessor',
    label: 'SCSS `&__element`',
    syntax: 'scss',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `.p { ${toEachItem({ selector, transform: (item) => `#{&} ${item}` })} { ${body} } }`,
    }),
    group: 'preprocessor',
    label: 'SCSS `#{&}`',
    syntax: 'scss',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${selector} { ${body} }`,
      nested: `.p { @at-root ${selector} { ${body} } }`,
    }),
    group: 'preprocessor',
    label: 'SCSS `@at-root`',
    syntax: 'scss',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `$gap: 1rem;\n.p { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } }`,
    }),
    group: 'preprocessor',
    label: 'SCSS variable before nesting',
    syntax: 'scss',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${selector} { ${body} }`,
      nested: `.mixin() { color: inherit; }\n${selector} { .mixin(); ${body} }`,
    }),
    group: 'preprocessor',
    label: 'Less mixin',
    syntax: 'less',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${selector} { ${body} }`,
      nested: `@mode: dark;\n${selector} when (@mode = dark) { ${body} }`,
    }),
    group: 'preprocessor',
    label: 'Less guard',
    syntax: 'less',
  },
  {
    build: ({ body, selector }) => {
      const split = findLeadingClass(selector);

      return split
        ? {
            flat: `${split[0]}-el${split[1]} { ${body} }`,
            nested: `${split[0]} { &-el${split[1]} { ${body} } }`,
          }
        : undefined;
    },
    group: 'preprocessor',
    label: 'Less `&-suffix`',
    syntax: 'less',
  },
];

/**
 * The coverage principle from ROADMAP.md: the requirement must apply
 * everywhere the trigger applies, and only to the same element
 */
function getCoverageCases([
  trigger,
  requirement,
]: DeclarationPair['pair']): CoverageCase[] {
  return [
    {
      code: `.a { ${trigger}; ${requirement}; }`,
      expected: 'pass',
      label: 'Both in one rule',
      reason: 'Baseline',
    },
    {
      code: `.a { ${trigger}; }`,
      expected: 'report',
      label: 'Trigger alone',
      reason: 'Baseline',
    },
    {
      code: `.a { ${trigger}; & { ${requirement}; } }`,
      expected: 'pass',
      label: 'Requirement in `& {}`',
      reason: '`&` is the same element, unconditionally',
    },
    {
      code: `.a { ${trigger}; .b { ${requirement}; } }`,
      expected: 'report',
      label: 'Requirement in a nested `.b`',
      reason: '`.b` is a different element',
    },
    {
      code: `.a { ${trigger}; &:hover { ${requirement}; } }`,
      expected: 'report',
      label: 'Requirement in `&:hover`',
      reason: 'It applies only on hover',
    },
    {
      code: `.a { ${trigger}; @media (min-width: 40em) { ${requirement}; } }`,
      expected: 'report',
      label: 'Requirement in a nested `@media`',
      reason: 'It is undefined below 40em',
    },
    {
      code: `.a { @media (min-width: 40em) { ${trigger}; ${requirement}; } }`,
      expected: 'pass',
      label: 'Both in a nested `@media`',
      reason: 'They share the same condition',
    },
    {
      code: `.a { ${requirement}; & { ${trigger}; } }`,
      expected: 'pass',
      label: 'Trigger in `& {}`, requirement in the parent',
      reason: '`&` is the same element',
    },
    {
      code: `.a { &.b { ${trigger}; ${requirement}; } }`,
      expected: 'pass',
      label: 'Both in `&.b`',
      reason: 'They share one rule',
    },
    {
      code: `.a { ${requirement}; &.b { ${trigger}; } }`,
      expected: 'pass',
      label: 'Trigger in `&.b`, requirement in the parent',
      reason: '`.a.b` is also `.a`',
    },
    {
      code: `.a { ${trigger}; &.b { ${requirement}; } }`,
      expected: 'report',
      label: 'Trigger in the parent, requirement in `&.b`',
      reason: 'A plain `.a` lacks it',
    },
  ];
}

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

function getSeedList(
  ruleSeeds: DeclarationPair | SeedPair,
): [SeedKind, Seed][] {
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

// The wrapping condition stays outside both versions, except in guard forms,
// which move it themselves
function getFormCase({
  form,
  seed,
}: {
  form: Form;
  seed: Seed;
}): FormCase | undefined {
  const formCase = form.build(seed);

  if (!formCase || !seed.wrap || form.group === 'guard') {
    return formCase;
  }

  return {
    flat: `${seed.wrap} { ${formCase.flat} }`,
    nested: `${seed.wrap} { ${formCase.nested} }`,
  };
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
    const ruleName = `${NAMESPACE}/${rule}`;
    const context = {
      linter: subject.linter,
      plugins: subject.plugins,
      ruleName,
    };

    for (const [kind, seed] of getSeedList(ruleSeeds)) {
      for (const form of forms) {
        const formCase = getFormCase({ form, seed });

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
