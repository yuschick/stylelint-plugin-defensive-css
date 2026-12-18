import { messages, name } from './meta';

testRule({
  config: [true],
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
  config: [true],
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
