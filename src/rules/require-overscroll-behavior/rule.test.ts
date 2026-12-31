import { messages, name } from './meta';

/* Test when both x and y are enabled (default) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { overflow: auto; overscroll-behavior: contain; }',
      description: 'overflow auto with overscroll-behavior',
    },
    {
      code: '.class { overflow: scroll; overscroll-behavior: none; }',
      description: 'overflow scroll with overscroll-behavior',
    },
    {
      code: '.class { overflow-x: auto; overscroll-behavior-x: contain; }',
      description: 'overflow-x auto with overscroll-behavior-x',
    },
    {
      code: '.class { overflow-y: scroll; overscroll-behavior-y: none; }',
      description: 'overflow-y scroll with overscroll-behavior-y',
    },
    {
      code: '.class { overflow-inline: auto; overscroll-behavior-inline: contain; }',
      description: 'overflow-inline auto with overscroll-behavior-inline',
    },
    {
      code: '.class { overflow-block: scroll; overscroll-behavior-block: none; }',
      description: 'overflow-block scroll with overscroll-behavior-block',
    },
    {
      code: '.class { overflow: auto; overscroll-behavior: auto; }',
      description:
        'overflow auto with overscroll-behavior auto (any value accepted)',
    },
    {
      code: '.class { overflow-x: auto; overscroll-behavior: contain; }',
      description:
        'overflow-x with overscroll-behavior shorthand (covers both axes)',
    },
    {
      code: '.class { overflow: hidden; }',
      description: 'overflow hidden (not scrollable)',
    },
    {
      code: '.class { overflow: visible; }',
      description: 'overflow visible (not scrollable)',
    },
    {
      code: '.class { overflow: auto scroll; overscroll-behavior: contain; }',
      description: 'overflow with two values and overscroll-behavior',
    },
    {
      code: '.class { overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; }',
      description: 'mixed overflow with axis-specific overscroll-behavior',
    },
    {
      code: '.class { overflow: clip; }',
      description: 'overflow clip (not scrollable)',
    },
    {
      code: '.class { overflow-wrap: break-word; }',
      description: 'overflow-wrap (not an overflow property)',
    },
    {
      code: '.class { overflow-anchor: auto; }',
      description: 'overflow-anchor (not an overflow property)',
    },
  ],

  reject: [
    {
      code: '.class { «overflow: auto»; }',
      description: 'overflow auto without overscroll-behavior',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow: scroll; }',
      description: 'overflow scroll without overscroll-behavior',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-x: auto; }',
      description: 'overflow-x auto without overscroll-behavior',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-y: scroll; }',
      description: 'overflow-y scroll without overscroll-behavior',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-inline: auto; }',
      description: 'overflow-inline auto without overscroll-behavior',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-block: scroll; }',
      description: 'overflow-block scroll without overscroll-behavior',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-x: auto; overscroll-behavior-y: contain; }',
      description: 'overflow-x but only overscroll-behavior-y (wrong axis)',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-y: scroll; overscroll-behavior-x: none; }',
      description: 'overflow-y but only overscroll-behavior-x (wrong axis)',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow: auto scroll; }',
      description:
        'overflow with two values, one scrollable, without overscroll-behavior',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-x: auto; overflow-y: hidden; }',
      description:
        'mixed overflow with one scrollable axis, without overscroll-behavior',
      message: messages.rejected('.class'),
    },
  ],
});

/* Test when the x axis is disabled and the y axis is enabled */
testRule({
  config: [true, { x: false }],
  ruleName: name,

  accept: [
    {
      code: '.class { overflow-x: auto; }',
      description: 'overflow-x auto without overscroll-behavior (x disabled)',
    },
    {
      code: '.class { overflow-inline: scroll; }',
      description:
        'overflow-inline scroll without overscroll-behavior (x disabled)',
    },
    {
      code: '.class { overflow-y: auto; overscroll-behavior-y: contain; }',
      description:
        'overflow-y auto with overscroll-behavior-y (y still checked)',
    },
    {
      code: '.class { overflow-y: auto; overscroll-behavior: contain; }',
      description:
        'overflow-y auto with overscroll-behavior shorthand (y still checked)',
    },
  ],

  reject: [
    {
      code: '.class { overflow-y: auto; }',
      description:
        'overflow-y auto without overscroll-behavior (y still checked)',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-block: scroll; }',
      description:
        'overflow-block scroll without overscroll-behavior (y still checked)',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow: auto; }',
      description: 'overflow shorthand affects both axes, y still checked',
      message: messages.rejected('.class'),
    },
  ],
});

/* Test when the x axis is enabled and the y axis is disabled */
testRule({
  config: [true, { y: false }],
  ruleName: name,

  accept: [
    {
      code: '.class { overflow-y: auto; }',
      description: 'overflow-y auto without overscroll-behavior (y disabled)',
    },
    {
      code: '.class { overflow-block: scroll; }',
      description:
        'overflow-block scroll without overscroll-behavior (y disabled)',
    },
    {
      code: '.class { overflow-x: auto; overscroll-behavior-x: contain; }',
      description:
        'overflow-x auto with overscroll-behavior-x (x still checked)',
    },
    {
      code: '.class { overflow-x: auto; overscroll-behavior: contain; }',
      description:
        'overflow-x auto with overscroll-behavior shorthand (x still checked)',
    },
  ],

  reject: [
    {
      code: '.class { overflow-x: auto; }',
      description:
        'overflow-x auto without overscroll-behavior (x still checked)',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow-inline: scroll; }',
      description:
        'overflow-inline scroll without overscroll-behavior (x still checked)',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { overflow: auto; }',
      description: 'overflow shorthand affects both axes, x still checked',
      message: messages.rejected('.class'),
    },
  ],
});

/* Test when both the x and y axis are disabled */
testRule({
  config: [true, { x: false, y: false }],
  ruleName: name,

  accept: [
    {
      code: '.class { overflow: auto; }',
      description: 'overflow auto without overscroll-behavior (both disabled)',
    },
    {
      code: '.class { overflow-x: scroll; }',
      description:
        'overflow-x scroll without overscroll-behavior (both disabled)',
    },
    {
      code: '.class { overflow-y: auto; }',
      description:
        'overflow-y auto without overscroll-behavior (both disabled)',
    },
  ],

  reject: [],
});

/* An option without a severity of its own takes the rule's */
testRule({
  config: [true, { severity: 'warning' }],
  ruleName: name,

  reject: [
    {
      code: '.class { overflow-x: auto; }',
      description: 'the x axis takes the rule severity',
      message: messages.rejected('.class'),
      severity: 'warning',
    },
  ],
});

/* An option's own severity overrides the rule's */
testRule({
  config: [true, { x: [true, { severity: 'error' }], severity: 'warning' }],
  ruleName: name,

  reject: [
    {
      code: '.class { overflow-x: auto; }',
      description: 'the x axis takes its own severity',
      message: messages.rejected('.class'),
      severity: 'error',
    },
  ],
});

/* Values are read as keywords, per axis */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { overflow: hidden auto; overscroll-behavior-y: contain; }',
      description: 'the two-value syntax scrolls only the y axis',
    },
    {
      code: '.a { overflow: auto hidden; overscroll-behavior-x: contain; }',
      description: 'the two-value syntax scrolls only the x axis',
    },
    {
      code: '.a { overflow: var(--overflow); }',
      description: 'an overflow from a custom property, which is unknown',
    },
    {
      code: '.a { overflow: hidden /* auto */; }',
      description: 'auto only in a comment',
    },
    {
      code: '.a { overflow-x: autoscroll; }',
      description: 'a longer identifier that contains auto',
    },
    {
      code: '.a { overflow: auto; overscroll-behavior: var(--overscroll); }',
      description: 'any overscroll-behavior value is an explicit choice',
    },
    {
      code: '.a { --overflow: auto; }',
      description: 'a custom property is never overflow',
    },
  ],

  reject: [
    {
      code: '.a { «overflow: hidden auto»; overscroll-behavior-x: contain; }',
      description: 'the y axis scrolls, but only x has overscroll-behavior',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: overlay»; }',
      description: 'overlay, a legacy alias of auto',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow-x: auto»; «overflow-y: scroll»; }',
      description: 'each scrollable declaration is reported in one run',
      warnings: [
        { message: messages.rejected('.a') },
        { message: messages.rejected('.a') },
      ],
    },
    {
      code: '.a { overflow: hidden; «overflow-y: auto»; }',
      description: 'the scrollable declaration is reported, not the last one',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: auto» !important; }',
      description: 'the range leaves out `!important`',
      message: messages.rejected('.a'),
    },
  ],
});

/* Pairing: overscroll-behavior must apply wherever the overflow does, on the same element */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { overflow: auto; & { overscroll-behavior: contain; } }',
      description: 'overscroll-behavior in `& {}`, the same element',
    },
    {
      code: '.a { overscroll-behavior: contain; &.b { overflow: auto; } }',
      description: 'overflow in `&.b`, which is also `.a`',
    },
    {
      code: '.a { @media (min-width: 40em) { overflow: auto; overscroll-behavior: contain; } }',
      description: 'both share one condition',
    },
    {
      code: '.a { overflow: auto; @include contain; }',
      description: 'an @include the plugin cannot read may set it',
    },
    {
      code: '@keyframes k { from { overflow: auto; } }',
      description: 'a keyframe is not an element',
    },
  ],

  reject: [
    {
      code: '.a { «overflow: auto»; .b { overscroll-behavior: contain; } }',
      description: 'overscroll-behavior on a nested descendant',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: auto»; &:hover { overscroll-behavior: contain; } }',
      description: 'overscroll-behavior only on hover',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: auto»; @media (min-width: 40em) { overscroll-behavior: contain; } }',
      description: 'overscroll-behavior only from 40em',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: auto»; @media (min-width: 40em) { overscroll-behavior-x: contain; } overscroll-behavior-y: contain; }',
      description: 'the y axis is covered everywhere, but x only from 40em',
      message: messages.rejected('.a'),
    },
    {
      code: '.p { & .a { «overflow: auto»; } }',
      description: 'a nested rule is reported once, not once per ancestor',
      message: messages.rejected('& .a'),
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.class { overflow: auto; }',
    message: messages.rejected('.class'),
  },
  ruleName: name,
  toggles: {
    x: '.class { overflow-x: auto; }',
    y: '.class { overflow-y: auto; }',
  },
});

testNesting({
  pair: ['overflow: auto', 'overscroll-behavior: contain'],
  ruleName: name,
});
