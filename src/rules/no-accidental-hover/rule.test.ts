import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '@media (hover: hover) { .btn:hover { color: black; } }',
      description: 'Use media query for button hover state.',
    },
    {
      code: '@media (min-width: 1400px) and (hover: hover) { .btn:hover { color: black; } }',
      description: 'Use media query for button hover state.',
    },
    {
      code: '@media ( hover: hover ) { .btn:hover { color: black; } }',
      description: 'Use media query for button hover state with spaces.',
    },
    {
      code: '@media (hover) { .btn:hover { color: black; } }',
      description: 'Use shorthand media query for button hover state.',
    },
    {
      code: '@media (min-width: 1px) { @media (hover: hover) { .btn:hover { color: black; } } }',
      description: 'Use nested media queries for button hover state.',
    },
    {
      code: '@media (hover: hover) { @media (min-width: 1px) { .btn:hover { color: black; } } }',
      description:
        'Use nested media queries with hover as the parent for button hover state.',
    },
    {
      code: '@media (min-width: 1px) { @media (hover: hover) { @media (min-width: 1px) { .btn:hover { color: black; } } } }',
      description:
        'Use nested media queries with hover in the middle for button hover state.',
    },
    {
      code: '@media all and (hover: hover) and (max-width: 699px) { .btn:hover { color: black; } }',
      description:
        'Use nested media queries with hover in the middle for button hover state.',
    },
    {
      code: 'div:not(:hover) { color: red; }',
      description: 'Use :hover selector inside of :not() selector.',
    },
    {
      code: 'div:not(:focus-visible, :hover) { color: red; }',
      description: 'Use :hover selector inside of a grouped :not() selector.',
    },
    {
      code: `web-component-name {
            &:defined {
                @media ( hover: hover ) {
                    details:not( [open] ) {
                        position: relative;

                        &::before {
                          content: '';
                        }

                        &:hover::before {
                          opacity: 1;
                        }
                    }
                }
            }
        }`,
      description: 'False positive complex example',
    },
    {
      code: '@media (any-hover: hover) { .btn:hover { color: black; } }',
      description: 'any input that can hover is a guard',
    },
    {
      code: '@media not (hover: none) { .btn:hover { color: black; } }',
      description: 'an inverse form gives the same result as (hover: hover)',
    },
    {
      code: '@MEDIA (HOVER: HOVER) { .btn:hover { color: black; } }',
      description: 'at-rule and feature names match in any letter case',
    },
    {
      code: '@media (hover: hover) or (any-hover: hover) { .btn:hover { color: black; } }',
      description: 'every branch of the condition can hover',
    },
    {
      code: '.btn:hover { @media (hover: hover) { color: black; } }',
      description: 'the declaration is guarded inside the hover rule',
    },
    {
      code: '@media (hover: hover) { @supports (display: grid) { .btn:hover { color: black; } } }',
      description: 'an independent condition inside the guard',
    },
    {
      code: '@custom-hover { .btn:hover { color: black; } }',
      description:
        'an unknown at-rule may hold the guard, so it is not reported',
    },
    {
      code: '@media (--can-hover) { .btn:hover { color: black; } }',
      description:
        'a custom media query is defined elsewhere, so it is not reported',
    },
  ],

  reject: [
    {
      code: '.fail-btn:hover { color: black; }',
      description: 'Use a hover pseudo selector not inside of a media query.',
      message: messages.rejected('.fail-btn:hover'),
    },
    {
      code: '@media (min-width: 1px) { .btn:hover { color: black; } }',
      description:
        'Use a hover pseudo selector inside of a min-width media query.',
      message: messages.rejected('.btn:hover'),
    },
    {
      code: '@media (hover: none) { .btn:hover { color: black; } }',
      description: 'a condition that excludes hover',
      message: messages.rejected('.btn:hover'),
    },
    {
      code: '@media (hover: hover), print { .btn:hover { color: black; } }',
      description: 'one query in the list does not require hover',
      message: messages.rejected('.btn:hover'),
    },
    {
      code: '@media not all and (hover: hover) { .btn:hover { color: black; } }',
      description: 'an inverse condition that excludes hover',
      message: messages.rejected('.btn:hover'),
    },
    {
      code: '@media (hover: hover), (pointer: coarse) { .btn:hover { color: black; } }',
      description: 'a second query that may not hover',
      message: messages.rejected('.btn:hover'),
    },
    {
      code: '@supports (display: grid) { .btn:hover { color: black; } }',
      description: 'a condition that is independent of hover',
      message: messages.rejected('.btn:hover'),
    },
    {
      code: '.btn:hover { @media print { color: black; } }',
      description: 'the declaration inside the hover rule is not guarded',
      message: messages.rejected('.btn:hover'),
    },
    {
      code: '.btn:hover { color: red; @media (hover: hover) { color: black; } }',
      description: 'one declaration is guarded and another is not',
      message: messages.rejected('.btn:hover'),
    },
  ],
});

/* Content the plugin can't read may hold the hover guard */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a:hover { @include hover-styles; }',
      description: 'only an @include, which may hold a guard',
    },
    {
      code: '.a:hover { @include hover { color: red; } }',
      description: 'declarations inside an @include block',
    },
    {
      code: '.a:hover { @apply underline; }',
      description: 'only a Tailwind @apply',
    },
  ],

  reject: [
    {
      code: '.a:hover { color: red; @include hover-styles; }',
      description: 'an unguarded declaration beside an @include',
      message: messages.rejected('.a:hover'),
    },
    {
      code: '.a:hover { @media print { color: red; } }',
      description: 'a declaration in a nested condition without a hover guard',
      message: messages.rejected('.a:hover'),
    },
  ],
});

/* The guard can sit on either side of a nested selector */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '@media (hover: hover) { .a { &:hover { color: red; } } }',
      description: 'a guard around a nested :hover',
    },
    {
      code: '.a { @media (hover: hover) { &:hover { color: red; } } }',
      description: 'a guard between the parent and :hover',
    },
    {
      code: '.a { &:hover { @media (hover: hover) { color: red; } } }',
      description: 'a guard inside a nested :hover',
    },
    {
      code: '.a:hover { @media (hover: hover) { .b { color: red; } } }',
      description: 'a guard around a rule nested in :hover',
    },
    {
      code: '.a:hover { .b { @media (hover: hover) { color: red; } } }',
      description: 'a guard inside a rule nested in :hover',
    },
    {
      code: '.a:hover { :not(&) { color: red; } }',
      description: 'a nested rule for when the parent is not hovered',
    },
    {
      code: '.a:hover { @include b { .c { color: red; } } }',
      description: 'a nested rule in an at-rule that may hold the guard',
    },
    {
      code: '.a:hover { @scope (.b) { .c { color: red; } } }',
      description: 'a nested rule whose parent is a scoping root',
    },
    {
      code: '.a:hover {}',
      description: 'a rule that styles nothing',
    },
    {
      code: '.a:NOT(:HOVER) { color: red; }',
      description: 'uppercase :not()',
    },
    {
      code: '[title=":hover"] { color: red; }',
      description: ':hover inside an attribute value',
    },
  ],
  reject: [
    {
      code: '.a { &«:hover» { color: red; } }',
      description: 'a nested :hover, named by its flat selector',
      message: messages.rejected('.a:hover'),
    },
    {
      code: '.p, .q { & .b:hover { color: red; } }',
      description:
        'a parent list, reported for each flat selector, as in `.p .b:hover, .q .b:hover`',
      warnings: [
        {
          column: 14,
          endColumn: 20,
          message: messages.rejected('.p .b:hover'),
        },
        {
          column: 14,
          endColumn: 20,
          message: messages.rejected('.q .b:hover'),
        },
      ],
    },
    {
      code: '.p, .q { .a:hover { .b { color: red; } } }',
      description:
        'a parent list above a :hover that a nested rule relies on, as in `.p .a:hover .b, .q .a:hover .b`',
      warnings: [
        {
          column: 12,
          endColumn: 18,
          message: messages.rejected('.p .a:hover'),
        },
        {
          column: 12,
          endColumn: 18,
          message: messages.rejected('.q .a:hover'),
        },
      ],
    },
    {
      code: '.a:hover { .b { color: red; } }',
      description: 'a rule nested in :hover, reported where :hover is written',
      warnings: [
        { column: 3, endColumn: 9, message: messages.rejected('.a:hover') },
      ],
    },
    {
      code: '.a:hover { @media (hover: hover) { color: red; } .b { color: red; } }',
      description: 'a nested rule outside the guard its parent uses',
      warnings: [
        { column: 3, endColumn: 9, message: messages.rejected('.a:hover') },
      ],
    },
    {
      code: '.a:hover { .b { .c { .d & { color: red; } } } }',
      description: 'a declaration several levels below :hover',
      warnings: [
        { column: 3, endColumn: 9, message: messages.rejected('.a:hover') },
      ],
    },
    {
      code: '.a:hover { .b:hover { color: red; } }',
      description: 'nested :hover rules, reported once on the nearest',
      warnings: [
        {
          column: 14,
          endColumn: 20,
          message: messages.rejected('.a:hover .b:hover'),
        },
      ],
    },
    {
      code: '.a:hover { .b, .c:hover { color: red; } }',
      description: 'a nested list where one selector relies on the parent',
      warnings: [
        { column: 3, endColumn: 9, message: messages.rejected('.a:hover') },
        {
          column: 18,
          endColumn: 24,
          message: messages.rejected('.a:hover .c:hover'),
        },
      ],
    },
    {
      code: '.card { &__link:hover { .icon { color: red; } } }',
      description: 'a parent only a preprocessor can resolve',
      warnings: [
        {
          column: 16,
          endColumn: 22,
          message: messages.rejected('&__link:hover'),
        },
      ],
    },
    {
      code: '.a, .b:hover { color: red; }',
      description: 'a list where one selector uses :hover',
      warnings: [
        { column: 7, endColumn: 13, message: messages.rejected('.b:hover') },
      ],
    },
    {
      code: '.a:hover, .b:hover { color: red; }',
      description: 'every :hover selector in a list',
      warnings: [
        { column: 3, endColumn: 9, message: messages.rejected('.a:hover') },
        { column: 13, endColumn: 19, message: messages.rejected('.b:hover') },
      ],
    },
    {
      code: '.a:not(:hover) .b:hover { color: red; }',
      description: ':not(:hover) on a different element',
      warnings: [
        {
          column: 18,
          endColumn: 24,
          message: messages.rejected('.a:not(:hover) .b:hover'),
        },
      ],
    },
    {
      code: '.a:HOVER { color: red; }',
      description: 'uppercase :hover',
      warnings: [
        { column: 3, endColumn: 9, message: messages.rejected('.a:HOVER') },
      ],
    },
    {
      code: '.a:hover .b:hover { color: red; }',
      description: ':hover on two elements, guarded by one fix',
      warnings: [
        {
          column: 3,
          endColumn: 9,
          message: messages.rejected('.a:hover .b:hover'),
        },
      ],
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.btn:hover { color: black; }',
    message: messages.rejected('.btn:hover'),
  },
  ruleName: name,
});

testNesting({
  accept: {
    body: 'color: red',
    selector: '.btn:hover',
    wrap: '@media (hover: hover)',
  },
  reject: { body: 'color: red', selector: '.btn:hover' },
  ruleName: name,
});
