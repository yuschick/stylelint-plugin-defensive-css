import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { display: flex; flex-wrap: wrap; }',
      description: 'display flex with explicit flex-wrap',
    },
    {
      code: '.class { display: flex; flex-wrap: nowrap; }',
      description: 'display flex with flex-wrap nowrap (explicit choice)',
    },
    {
      code: '.class { display: flex; flex-wrap: wrap-reverse; }',
      description: 'display flex with flex-wrap wrap-reverse',
    },
    {
      code: '.class { display: flex; flex-flow: row wrap; }',
      description: 'display flex with flex-flow including wrap',
    },
    {
      code: '.class { display: flex; flex-flow: wrap; }',
      description: 'display flex with flex-flow wrap shorthand',
    },
    {
      code: '.class { display: flex; flex-flow: column wrap; }',
      description: 'display flex with flex-flow column and wrap',
    },
    {
      code: '.class { display: flex; flex-direction: column; }',
      description:
        'display flex with column direction (exempt from wrap requirement)',
    },
    {
      code: '.class { display: flex; flex-flow: column; }',
      description:
        'display flex with flex-flow column (exempt from wrap requirement)',
    },
    {
      code: '.class { display: block; }',
      description: 'no flex display',
    },
    {
      code: '.class { display: inline-flex; flex-wrap: wrap; }',
      description: 'inline-flex with flex-wrap',
    },
    {
      code: '.class { display: flex; flex-direction: column-reverse; }',
      description: 'column-reverse direction (exempt)',
    },
    {
      code: '.class { display: flex; flex-flow: column-reverse; }',
      description: 'flex-flow column-reverse (exempt)',
    },
    {
      code: '.class { display: flex; flex-flow: row nowrap; }',
      description: 'flex-flow with row and nowrap',
    },
    {
      code: '.class { display: flex; flex-flow: nowrap; }',
      description: 'flex-flow with nowrap shorthand',
    },
    {
      code: '.class { display: flex; flex-flow: row-reverse nowrap; }',
      description: 'flex-flow with row-reverse and nowrap',
    },
    {
      code: '.class { display: flex; flex-flow: column nowrap; }',
      description: 'flex-flow with column and nowrap (column exempt)',
    },
    {
      code: `
        @media (min-width: 768px) {
          .class { display: flex; flex-flow: row nowrap; }
        }
      `,
      description: 'flex-flow with nowrap inside media query',
    },
    {
      code: `
        @media (min-width: 768px) {
          .class { display: flex; flex-wrap: nowrap; }
        }
      `,
      description: 'flex-wrap nowrap inside media query',
    },
    {
      code: '.class { display: grid; }',
      description: 'grid display (not flex)',
    },
    {
      code: `
        .class {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
        }
      `,
      description: 'flex with other properties and wrap',
    },
    {
      code: `
        .row { display: flex; flex-wrap: wrap; }
        .column { display: flex; flex-direction: column; }
      `,
      description: 'multiple rules with different configurations',
    },
    {
      code: '%row { display: flex; }',
      description:
        'an SCSS placeholder, whose declarations style whatever extends it',
    },
    {
      code: '.row() { display: flex; }',
      description:
        'a Less mixin, whose declarations style whatever includes it',
    },
    {
      code: '.row(@gap: 1rem) { display: flex; }',
      description: 'a Less parametric mixin',
    },
    {
      code: '.row() when (@mode = dark) { display: flex; }',
      description: 'a guarded Less mixin',
    },
    {
      code: '@keyframes grow { from { display: flex; } }',
      description: 'a keyframe, which is not an element',
    },
  ],
  reject: [
    {
      code: '.row() { .item { display: flex; } }',
      description:
        'a style rule inside a Less mixin, which is output wherever the mixin is included',
      message: messages.rejected('.item'),
    },
    {
      code: '.class { «display: flex»; }',
      description:
        'display flex without flex-wrap, reported on the declaration',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { display: flex; flex-direction: row; }',
      description: 'display flex with explicit row direction but no wrap',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { display: inline-flex; }',
      description: 'inline-flex without flex-wrap',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { display: flex; flex-flow: row; }',
      description: 'flex-flow with row but no wrap',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { display: flex; flex-direction: row-reverse; }',
      description: 'row-reverse still needs wrap',
      message: messages.rejected('.class'),
    },
    {
      code: `
        .class {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
      `,
      description: 'flex with other properties but no wrap',
      message: messages.rejected('.class'),
    },
  ],
});

/* A rule's own declarations decide, so a nested rule styles a different element */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { @media (min-width: 40em) { display: flex; flex-wrap: wrap; } }',
      description: 'display and flex-wrap share one condition',
    },
    {
      code: '.a { @media (min-width: 40em) { display: flex; } @media (min-width:40em) { flex-wrap: wrap; } }',
      description:
        'display and flex-wrap under the same condition written twice',
    },
    {
      code: '.a { display: flex; @media (hover: hover) { flex-wrap: wrap; } @media (hover: none) { flex-wrap: nowrap; } }',
      description:
        'flex-wrap under conditions that together cover every hover value',
    },
    {
      code: '.a { display: flex; @media (width < 40em) { flex-wrap: wrap; } @media (width >= 40em) { flex-wrap: nowrap; } }',
      description:
        'flex-wrap under width ranges the plugin cannot compare, which may cover every width',
    },
    {
      code: '.a { display: flex; @media (--wide) { flex-wrap: wrap; } }',
      description:
        'flex-wrap under a custom media query, which may always match',
    },
    {
      code: '.a { @media (min-width: 40em) { display: flex; flex-direction: column; } }',
      description: 'a column direction wherever display applies',
    },
    {
      code: '.a { display: flex; @layer base { flex-wrap: wrap; } }',
      description: 'flex-wrap inside a layer nested in the rule',
    },
    {
      code: '.a { display: flex; @include wrap; }',
      description: 'an @include the plugin cannot read may set flex-wrap',
    },
    {
      code: '.a { display: flex; @apply flex-wrap; }',
      description: 'a Tailwind @apply may set flex-wrap',
    },
    {
      code: '.a { @include mobile { display: flex; } }',
      description: 'display inside an @include the plugin cannot read',
    },
  ],

  reject: [
    {
      code: '.a { display: flex; .b { flex-wrap: wrap; } }',
      description: 'flex-wrap on a nested descendant does not wrap .a',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { display: flex; &:hover { flex-wrap: wrap; } }',
      description: 'flex-wrap only on hover does not wrap .a',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { display: flex; @media print { .b { flex-wrap: wrap; } } }',
      description: 'flex-wrap on a descendant inside a nested condition',
      message: messages.rejected('.a'),
    },
    {
      code: '.p { & .a { display: flex; } }',
      description: 'a nested container is reported once, not once per ancestor',
      warnings: [{ message: messages.rejected('& .a') }],
    },
    {
      code: '.a { display: flex; @media (min-width: 40em) { display: inline-flex; } }',
      description: 'each display without flex-wrap is reported',
      warnings: [
        { message: messages.rejected('.a') },
        { message: messages.rejected('.a') },
      ],
    },
    {
      code: '.a { display: flex; @media (min-width: 40em) { flex-wrap: wrap; } }',
      description: 'flex-wrap only from 40em leaves narrower widths unwrapped',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { display: flex; @media (hover: hover) { flex-wrap: wrap; } }',
      description: 'flex-wrap only with hover leaves touch screens unwrapped',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { @media (min-width: 40em) { display: flex; @media (hover: hover) { flex-wrap: wrap; } } }',
      description: 'flex-wrap narrowed by hover inside the shared condition',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { display: flex; @media (min-width: 40em) { flex-direction: column; } }',
      description: 'a column direction only from 40em',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { display: flex; @supports (display: grid) { flex-wrap: wrap; } }',
      description: 'flex-wrap only where a @supports test passes',
      message: messages.rejected('.a'),
    },
  ],
});

/* Values are read as keywords, and a value the plugin can't read is unknown */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { display: var(--flex-display); }',
      description: 'a display from a custom property, which is unknown',
    },
    {
      code: '.a { display: block /* flex */; }',
      description: 'flex only in a comment',
    },
    {
      code: '.a { display: flexible; }',
      description: 'a longer identifier that contains flex',
    },
    {
      code: '.a { display: -webkit-flex; }',
      description:
        'a prefixed display, which comes beside a standard one that is checked',
    },
    {
      code: '.a { display: flex; flex-flow: var(--flow); }',
      description: 'a flex-flow from a custom property may set wrapping',
    },
    {
      code: '.a { display: flex; flex-direction: var(--direction); }',
      description: 'a direction from a custom property may be a column',
    },
    {
      code: '.a { display: flex; flex-flow: inherit; }',
      description: 'a flex-flow inherited from the parent may set wrapping',
    },
    {
      code: '.a { display: flex; flex-flow: row var(--wrap); }',
      description: 'a flex-flow with a custom property may set wrapping',
    },
  ],

  reject: [
    {
      code: '.a { «display: flex» !important; }',
      description: 'the range leaves out `!important`',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «display: block flex»; }',
      description: 'the two-value syntax for a block flex container',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «display: flex inline»; }',
      description: 'the two-value syntax for an inline flex container',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { display: -webkit-box; display: -webkit-flex; «display: flex»; }',
      description:
        'prefixed fallbacks are reported once, on the standard value',
      message: messages.rejected('.a'),
    },
  ],
});

/* `& {}` styles the same element, and `&.b` narrows it, so its parent's declarations apply too */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { display: flex; & { flex-wrap: wrap; } }',
      description: 'flex-wrap in `& {}`, the same element',
    },
    {
      code: '.a { flex-wrap: wrap; & { display: flex; } }',
      description: 'display in `& {}`, with flex-wrap in the parent',
    },
    {
      code: '.a { flex-wrap: wrap; &.b { display: flex; } }',
      description: 'display in `&.b`, which is also `.a`',
    },
    {
      code: '.a { flex-wrap: wrap; &:hover { display: flex; } }',
      description: 'display only on hover, with flex-wrap on `.a`',
    },
    {
      code: '.a { flex-wrap: wrap; .theme & { display: flex; } }',
      description: '`.theme .a` is also `.a`',
    },
    {
      code: '.a { flex-wrap: wrap; &.b { &:hover { display: flex; } } }',
      description: 'flex-wrap from a grandparent through a narrowed parent',
    },
    {
      code: '.a { flex-wrap: wrap; @media (min-width: 40em) { &.b { display: flex; } } }',
      description:
        'flex-wrap from the parent reaches a rule inside a condition',
    },
    {
      code: '.a { @media (min-width: 40em) { flex-wrap: wrap; &.b { display: flex; } } }',
      description: 'flex-wrap and the narrowed rule share one condition',
    },
  ],

  reject: [
    {
      code: '.a { & { «display: flex»; } }',
      description: 'display in `& {}` is reported once, as the parent',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { flex-wrap: wrap; & .b { «display: flex»; } }',
      description: 'a descendant does not get the parent flex-wrap',
      message: messages.rejected('& .b'),
    },
    {
      code: '.a { «display: flex»; &.b { flex-wrap: wrap; } }',
      description: 'flex-wrap only on `.a.b` leaves a plain `.a` unwrapped',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { @media print { flex-wrap: wrap; } &.b { «display: flex»; } }',
      description: 'flex-wrap from the parent only in print',
      message: messages.rejected('&.b'),
    },
  ],
});

/* Browsers ignore the letter case of properties and keywords */
testRule({
  config: [true],
  ruleName: name,

  accept: [
    {
      code: '.a { display: flex; FLEX-WRAP: WRAP; }',
      description: 'uppercase flex-wrap',
    },
    {
      code: '.a { display: flex; Flex-Flow: ROW WRAP; }',
      description: 'mixed-case flex-flow that sets wrapping',
    },
    {
      code: '.a { display: flex; flex-flow: COLUMN; }',
      description: 'uppercase column in flex-flow',
    },
    {
      code: '.a { display: flex; FLEX-DIRECTION: COLUMN; }',
      description: 'uppercase column direction',
    },
    {
      code: '.a { --DISPLAY: flex; }',
      description: 'a custom property is never display',
    },
  ],

  reject: [
    {
      code: '.a { DISPLAY: FLEX; }',
      description: 'uppercase display',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { display: Inline-Flex; }',
      description: 'mixed-case inline-flex',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { display: flex; --FLEX-WRAP: wrap; }',
      description: 'a custom property does not set flex-wrap',
      message: messages.rejected('.a'),
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.a { display: flex; }',
    message: messages.rejected('.a'),
  },
  ruleName: name,
});

testNesting({
  pair: ['display: flex', 'flex-wrap: wrap'],
  ruleName: name,
});
