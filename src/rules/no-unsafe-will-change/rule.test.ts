import { messages, name } from './meta';

/* Test when there is no 'ignore' option passed (default) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: 'div { will-change: auto; }',
      description: 'single default property',
    },
    {
      code: 'div { will-change: revert-layer; }',
      description: 'single default property',
    },
    {
      code: 'div { will-change: transform; }',
      description: 'single composite property',
    },
    {
      code: 'div { will-change: opacity; }',
      description: 'opacity only',
    },
    {
      code: 'div { will-change: transform, opacity; }',
      description: 'two composite properties (at limit)',
    },
    {
      code: '.button:hover { will-change: transform; }',
      description: 'composite property in pseudo-class',
    },
    {
      code: '@media (min-width: 768px) { div { will-change: opacity; } }',
      description: 'composite property in media query',
    },
    {
      code: 'div { will-change: -webkit-transform; }',
      description: 'webkit vendor prefix',
    },
    {
      code: 'div { will-change: -moz-transform; }',
      description: 'moz vendor prefix',
    },
    {
      code: 'div { will-change: -ms-transform; }',
      description: 'ms vendor prefix',
    },
    {
      code: 'div { will-change: -o-transform; }',
      description: 'opera vendor prefix',
    },
    {
      code: 'div { will-change: -webkit-filter; }',
      description: 'webkit filter',
    },
    {
      code: 'div { will-change: -webkit-backdrop-filter; }',
      description: 'webkit backdrop-filter',
    },
    {
      code: 'div { will-change: -webkit-transform, opacity; }',
      description: 'vendor prefix with standard property',
    },
    {
      code: '* > div { will-change: transform; }',
      description: 'A universal selector that is not the subject.',
    },
    {
      code: '* div, *.card, *[hidden], *#a { will-change: transform; }',
      description: 'A universal selector narrowed by another part.',
    },
    {
      code: '*:hover, *:not(.a) { will-change: transform; }',
      description: 'A universal selector narrowed by a pseudo-class.',
    },
    {
      code: '[title="a * b"] { will-change: transform; }',
      description: 'An asterisk in a string.',
    },
    {
      code: 'div /* * */ { will-change: transform; }',
      description: 'An asterisk in a comment.',
    },
    {
      code: '* { .card { will-change: transform; } }',
      description: 'A nested rule that adds a class.',
    },
    {
      code: '* { &:hover { will-change: transform; } }',
      description: 'A nested rule that narrows its parent.',
    },
    {
      code: 'div { will-change: var(--property); }',
      description: 'A var(), which cannot be known.',
    },
    {
      code: 'div { will-change: transform, opacity, var(--properties, width); }',
      description: 'A var() beside the most properties allowed.',
    },
    {
      code: 'div { will-change: transform /* , width, height */; }',
      description: 'Properties in a comment.',
    },
    {
      code: 'div { will-change: -webkit-opacity, -moz-initial; }',
      description: 'A prefixed property and a prefixed keyword.',
    },
    {
      code: 'div { --will-change: width; will-change-x: width; }',
      description: 'Other properties.',
    },
    {
      code: '@keyframes a { from { will-change: transform; } }',
      description: 'A keyframe, which has no selector to check.',
    },
    {
      code: ':is(.a, .b), *:is(.a) { will-change: transform; }',
      description: 'A function that matches only some elements.',
    },
  ],

  reject: [
    {
      code: 'div { will-change: transform, opacity, perspective; }',
      description: 'exceeds max properties (3 > 2)',
      message: messages.exceedsLimit(3, 2),
    },
    {
      code: '* { will-change: transform; }',
      description: 'universal selector',
      message: messages.invalidSelector('*'),
    },
    {
      code: '* { will-change: width, height, margin; }',
      description: 'will-change with multiple properties on a star selector',
      warnings: [
        { message: messages.invalidSelector('*') },
        { message: messages.exceedsLimit(3, 2) },
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('height') },
        { message: messages.invalidProperty('margin') },
      ],
    },
    {
      code: '.container > * { will-change: width; }',
      description: 'will-change inside a nested * selector',
      warnings: [
        { message: messages.invalidSelector('.container > *') },
        { message: messages.invalidProperty('width') },
      ],
    },
    {
      code: '.container > * { will-change: opacity; }',
      description: 'universal selector in descendant',
      message: messages.invalidSelector('.container > *'),
    },
    {
      code: 'div { will-change: transform, opacity, filter; }',
      description: 'exceeds max properties (3 > 2)',
      message: messages.exceedsLimit(3, 2),
    },
    {
      code: 'div { will-change: width; }',
      description: 'non-composite property (width)',
      message: messages.invalidProperty('width'),
    },
    {
      code: 'div { will-change: height; }',
      description: 'non-composite property (height)',
      message: messages.invalidProperty('height'),
    },
    {
      code: 'div { will-change: margin; }',
      description: 'non-composite property (margin)',
      message: messages.invalidProperty('margin'),
    },
    {
      code: 'div { will-change: top; }',
      description: 'non-composite property (top)',
      message: messages.invalidProperty('top'),
    },
    {
      code: 'div { will-change: width, height; }',
      description: 'multiple non-composite properties',
      warnings: [
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('height') },
      ],
    },
    {
      code: 'div { will-change: transform, width, opacity; }',
      description: 'mixed composite and non-composite',
      warnings: [
        {
          message: messages.exceedsLimit(3, 2),
        },
        { message: messages.invalidProperty('width') },
      ],
    },
    {
      code: '* { will-change: width, height, margin; }',
      description: 'universal selector with multiple issues',
      warnings: [
        {
          message: messages.invalidSelector('*'),
        },
        {
          message: messages.exceedsLimit(3, 2),
        },
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('height') },
        { message: messages.invalidProperty('margin') },
      ],
    },
    {
      code: 'div { will-change: -webkit-width; }',
      description: 'vendor prefix on non-composite property',
      message: messages.invalidProperty('-webkit-width'),
    },
    {
      code: 'div { will-change: -moz-box-sizing; }',
      description: 'moz prefix on non-composite property',
      message: messages.invalidProperty('-moz-box-sizing'),
    },
    {
      code: 'div { will-change: width, transform, Height; }',
      description: 'Each property is reported on its own, as written.',
      warnings: [
        { message: messages.exceedsLimit(3, 2) },
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('Height') },
      ],
    },
    {
      code: 'div { will-change: /* a */ «transform, opacity, filter» !important; }',
      description: 'The limit is reported on the value.',
      message: messages.exceedsLimit(3, 2),
    },
    {
      code: 'div { will-change: /* a */ «--Size»; }',
      description: 'A custom property, which browsers do not composite.',
      message: messages.invalidProperty('--Size'),
    },
    {
      code: 'div { will-change: «transform, opacity, filter, var(--more)»; }',
      description: 'More known properties than the limit beside a var().',
      message: messages.exceedsLimit(3, 2),
    },
    {
      code: '.a, *, .b > * { will-change: transform; }',
      description: 'Universal selectors in a list, named without the others.',
      message: messages.invalidSelector('*, .b > *'),
    },
    {
      code: '*:before, *:AFTER { «will-change: transform;» }',
      description: 'The legacy single colon of a pseudo-element.',
      message: messages.invalidSelector('*:before, *:AFTER'),
    },
    {
      code: '*:first-line, *:first-letter { will-change: transform; }',
      description: 'The other pseudo-elements with a legacy single colon.',
      message: messages.invalidSelector('*:first-line, *:first-letter'),
    },
    {
      code: '.a > * { &:before { will-change: transform; } }',
      description: 'A nested legacy pseudo-element.',
      message: messages.invalidSelector(':is(.a > *):before'),
    },
    {
      code: '*::before, *::after { will-change: transform; }',
      description: 'Pseudo-elements of every element.',
      message: messages.invalidSelector('*::before, *::after'),
    },
    {
      code: '*|* { will-change: transform; }',
      description: 'A universal selector with a namespace.',
      message: messages.invalidSelector('*|*'),
    },
    {
      code: '* { @media (min-width: 1px) { will-change: transform; } }',
      description: 'A condition inside the rule.',
      message: messages.invalidSelector('*'),
    },
    {
      code: '* { & { will-change: transform; } }',
      description: 'A nested rule for the same element.',
      message: messages.invalidSelector('*'),
    },
    {
      code: '.a, .b { > * { will-change: transform; } }',
      description: 'A nested universal selector, named by its flat form.',
      message: messages.invalidSelector('.a > *, .b > *'),
    },
    {
      code: '* { &::before { will-change: transform; } }',
      description: 'A nested pseudo-element of every element.',
      message: messages.invalidSelector('*::before'),
    },
    {
      code: 'div { will-change: «width», «Height»; }',
      description: 'The range of each property.',
      warnings: [
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('Height') },
      ],
    },
    {
      code: '.a > * { &::before { will-change: transform; } }',
      description: 'A nested pseudo-element under a longer parent.',
      message: messages.invalidSelector(':is(.a > *)::before'),
    },
    {
      code: '.a :where(.b, *) { will-change: transform; }',
      description: 'A function that matches every element.',
      message: messages.invalidSelector('.a :where(.b, *)'),
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { maxProperties: 3 }],
  ruleName: name,

  accept: [
    {
      code: 'div { will-change: transform; }',
      description: 'single composite property',
    },
    {
      code: 'div { will-change: opacity; }',
      description: 'opacity only',
    },
    {
      code: 'div { will-change: transform, opacity; }',
      description: 'two composite properties (at limit)',
    },
    {
      code: '.button:hover { will-change: transform; }',
      description: 'composite property in pseudo-class',
    },
    {
      code: '@media (min-width: 768px) { div { will-change: opacity; } }',
      description: 'composite property in media query',
    },
    {
      code: 'div { will-change: -webkit-transform, -moz-transform, transform; }',
      description: 'three vendor-prefixed properties at limit',
    },
  ],

  reject: [
    {
      code: '* { will-change: transform; }',
      description: 'universal selector',
      message: messages.invalidSelector('*'),
    },
    {
      code: '* { will-change: width, height, margin, padding; }',
      description: 'will-change with multiple properties on a star selector',
      warnings: [
        { message: messages.invalidSelector('*') },
        { message: messages.exceedsLimit(4, 3) },
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('height') },
        { message: messages.invalidProperty('margin') },
        { message: messages.invalidProperty('padding') },
      ],
    },
    {
      code: '.container > * { will-change: width; }',
      description: 'will-change inside a nested * selector',
      warnings: [
        { message: messages.invalidSelector('.container > *') },
        { message: messages.invalidProperty('width') },
      ],
    },
    {
      code: '.container > * { will-change: opacity; }',
      description: 'universal selector in descendant',
      message: messages.invalidSelector('.container > *'),
    },
    {
      code: 'div { will-change: transform, opacity, filter, margin; }',
      description: 'exceeds max properties (4 > 3)',
      warnings: [
        { message: messages.exceedsLimit(4, 3) },
        { message: messages.invalidProperty('margin') },
      ],
    },
    {
      code: 'div { will-change: width; }',
      description: 'non-composite property (width)',
      message: messages.invalidProperty('width'),
    },
    {
      code: 'div { will-change: height; }',
      description: 'non-composite property (height)',
      message: messages.invalidProperty('height'),
    },
    {
      code: 'div { will-change: margin; }',
      description: 'non-composite property (margin)',
      message: messages.invalidProperty('margin'),
    },
    {
      code: 'div { will-change: top; }',
      description: 'non-composite property (top)',
      message: messages.invalidProperty('top'),
    },
    {
      code: 'div { will-change: width, height; }',
      description: 'multiple non-composite properties',
      warnings: [
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('height') },
      ],
    },
    {
      code: 'div { will-change: transform, width, opacity, height; }',
      description: 'mixed composite and non-composite',
      warnings: [
        {
          message: messages.exceedsLimit(4, 3),
        },
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('height') },
      ],
    },
    {
      code: '* { will-change: width, height, margin, padding; }',
      description: 'universal selector with multiple issues',
      warnings: [
        {
          message: messages.invalidSelector('*'),
        },
        {
          message: messages.exceedsLimit(4, 3),
        },
        { message: messages.invalidProperty('width') },
        { message: messages.invalidProperty('height') },
        { message: messages.invalidProperty('margin') },
        { message: messages.invalidProperty('padding') },
      ],
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { ignore: ['height', 'width'] }],
  ruleName: name,

  accept: [
    {
      code: 'div { will-change: width; }',
      description: 'width is ignored',
    },
    {
      code: 'div { will-change: height; }',
      description: 'height is ignored',
    },
    {
      code: 'div { will-change: width, height; }',
      description: 'both ignored properties',
    },
  ],

  reject: [
    {
      code: 'div { will-change: margin; }',
      description: 'non-ignored non-composite property',
      message: messages.invalidProperty('margin'),
    },
    {
      code: 'div { will-change: width, margin; }',
      description: 'mixed ignored and non-ignored',
      message: messages.invalidProperty('margin'),
    },
  ],
});

testRule({
  config: [true, { ignore: ['/^margin/', /^padding-/, '--Size'] }],
  ruleName: name,

  accept: [
    {
      code: 'div { will-change: MARGIN-TOP, padding-left; }',
      description: 'Properties that match a pattern, in any letter case.',
    },
    {
      code: 'div { will-change: --Size; }',
      description: 'A custom property in the same letter case.',
    },
  ],

  reject: [
    {
      code: 'div { will-change: «--size», «padding»; }',
      description: 'Properties that match no pattern.',
      warnings: [
        { message: messages.invalidProperty('--size') },
        { message: messages.invalidProperty('padding') },
      ],
    },
  ],
});

/* Values and selectors only a preprocessor can resolve */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: 'div { will-change: $property; }',
      description: 'An SCSS variable.',
    },
    {
      code: 'div { will-change: transform, $property; }',
      description: 'An SCSS variable in a list.',
    },
    {
      code: 'div { will-change: transform, @property; }',
      description: 'A Less variable in a list.',
    },
    {
      code: '%universal { will-change: transform; }',
      description: 'An SCSS placeholder.',
    },
  ],
});

/* Stylelint applies the severity, so `defaultSeverity` is respected */
testRule({
  caseVariants: true,
  config: [true],
  defaultSeverity: 'warning',
  ruleName: name,

  reject: [
    {
      code: 'div { will-change: transform, opacity, perspective; }',
      description: 'takes the default severity from the config',
      message: messages.exceedsLimit(3, 2),
      severity: 'warning',
    },
  ],
});

testStandardOptions({
  ignore: 'width',
  invalidOptions: [
    { maxProperties: 0 },
    { maxProperties: [1, 9] },
    { maxProperties: [] },
  ],
  reject: {
    code: 'div { will-change: width; }',
    message: messages.invalidProperty('width'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'will-change: auto', selector: 'div' },
  reject: {
    body: 'will-change: transform, opacity, perspective',
    selector: 'div',
  },
  ruleName: name,
});
