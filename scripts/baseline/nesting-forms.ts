/**
 * The nesting matrix from ROADMAP.md: each nested form with its flat
 * equivalent, and the coverage cases for pairing rules. The nesting test
 * suite and `npm run baseline` share them, so both measure the same forms.
 * It imports nothing, so the baseline script can load it with Node alone.
 */

export type Syntax = 'css' | 'less' | 'scss';

type FormGroup = 'guard' | 'native' | 'preprocessor';

/** One example of a rule's code, as a selector and the declarations inside it */
export interface Seed {
  body: string;
  selector: string;
  /** An at-rule prelude the rule is wrapped in, such as `@media (hover: hover)` */
  wrap?: string;
}

/** A pairing rule's trigger and requirement declarations */
export type DeclarationPair = [trigger: string, requirement: string];

export interface FormCase {
  flat: string;
  nested: string;
}

export interface Form {
  build: (seed: Seed) => FormCase | undefined;
  group: FormGroup;
  /**
   * Whether the nested form says exactly what its flat form says. When it
   * doesn't, such as SCSS `#{&}`, a rule may skip it without a report.
   */
  isResolvable: boolean;
  label: string;
  syntax: Syntax;
}

export interface CoverageCase {
  code: string;
  expected: 'pass' | 'report';
  label: string;
  reason: string;
}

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
export const forms: Form[] = [
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `.p { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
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
    isResolvable: true,
    label: 'Compound `&.b`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `.p { ${selector} { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: 'Implicit `.a { .b {} }`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `${item} .p` })} { ${body} }`,
      nested: `.p { ${toEachItem({ selector, transform: (item) => `${item} &` })} { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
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
    isResolvable: true,
    label: 'Pseudo-class nested `.b { &:hover {} }`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `${item}::before` })} { ${body} }`,
      nested: `${selector} { &::before { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: 'Pseudo-element nested `.b { &::before {} }`',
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
    isResolvable: true,
    label: 'Parent list `.p, .q { & .b {} }`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `:is(.p) ${item}` })} { ${body} }`,
      nested: `.p { ${toEachItem({ selector, transform: (item) => `:is(&) ${item}` })} { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: '`&` inside `:is()`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p .q ${item}` })} { ${body} }`,
      nested: `.p { .q { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: 'Two levels deep',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `@media (min-width: 1px) { ${selector} { ${body} } }`,
      nested: `${selector} { @media (min-width: 1px) { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: '`@media` inside a rule',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `@supports (display: grid) { ${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} } }`,
      nested: `.p { @supports (display: grid) { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: 'Rule, `@supports`, then `&`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `@container (min-width: 1px) { ${selector} { ${body} } }`,
      nested: `${selector} { @container (min-width: 1px) { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: '`@container` inside a rule',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `@layer nested { ${selector} { ${body} } }`,
      nested: `${selector} { @layer nested { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: '`@layer` inside a rule',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `@scope (.p) { ${selector} { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: '`@scope`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `@scope (.p) { ${toEachItem({ selector, transform: (item) => `:scope ${item}` })} { ${body} } }`,
    }),
    group: 'native',
    isResolvable: true,
    label: '`@scope` with `:scope`',
    syntax: 'css',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `${item} .p` })} { ${body} }`,
      nested: `.p { @nest ${toEachItem({ selector, transform: (item) => `${item} &` })} { ${body} } }`,
    }),
    group: 'native',
    isResolvable: false,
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
    isResolvable: true,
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
    isResolvable: true,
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
    isResolvable: true,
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
    isResolvable: false,
    label: 'SCSS `&__element`',
    syntax: 'scss',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `.p { ${toEachItem({ selector, transform: (item) => `#{&} ${item}` })} { ${body} } }`,
    }),
    group: 'preprocessor',
    isResolvable: false,
    label: 'SCSS `#{&}`',
    syntax: 'scss',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${selector} { ${body} }`,
      nested: `.p { @at-root ${selector} { ${body} } }`,
    }),
    group: 'preprocessor',
    isResolvable: false,
    label: 'SCSS `@at-root`',
    syntax: 'scss',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${toEachItem({ selector, transform: (item) => `.p ${item}` })} { ${body} }`,
      nested: `$gap: 1rem;\n.p { ${toEachItem({ selector, transform: (item) => `& ${item}` })} { ${body} } }`,
    }),
    group: 'preprocessor',
    isResolvable: true,
    label: 'SCSS variable before nesting',
    syntax: 'scss',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${selector} { ${body} }`,
      nested: `.mixin() { color: inherit; }\n${selector} { .mixin(); ${body} }`,
    }),
    group: 'preprocessor',
    isResolvable: false,
    label: 'Less mixin',
    syntax: 'less',
  },
  {
    build: ({ body, selector }) => ({
      flat: `${selector} { ${body} }`,
      nested: `@mode: dark;\n${selector} when (@mode = dark) { ${body} }`,
    }),
    group: 'preprocessor',
    isResolvable: false,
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
    isResolvable: false,
    label: 'Less `&-suffix`',
    syntax: 'less',
  },
];

/**
 * The coverage principle from ROADMAP.md: the requirement must apply
 * everywhere the trigger applies, and only to the same element
 */
export function getCoverageCases([
  trigger,
  requirement,
]: DeclarationPair): CoverageCase[] {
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
    {
      code: `.a { &::before { ${trigger}; ${requirement}; } }`,
      expected: 'pass',
      label: 'Both in `&::before`',
      reason: 'They share one rule',
    },
    {
      code: `.a { ${requirement}; &::before { ${trigger}; } }`,
      expected: 'report',
      label: 'Trigger in `&::before`, requirement in the parent',
      reason: 'A pseudo-element is a different element',
    },
    {
      code: `.a { ${requirement}; &:before { ${trigger}; } }`,
      expected: 'report',
      label: 'Trigger in `&:before`, requirement in the parent',
      reason: '`:before` is the same pseudo-element as `::before`',
    },
    {
      code: `.a { ${trigger}; &::before { ${requirement}; } }`,
      expected: 'report',
      label: 'Trigger in the parent, requirement in `&::before`',
      reason: 'A pseudo-element is a different element',
    },
  ];
}

// The wrapping condition stays outside both versions, except in guard forms,
// which move it themselves
export function findFormCase({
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
