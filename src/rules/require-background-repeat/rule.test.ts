import { messages, name } from './meta';

/* Test when both background-repeat and mask-repeat are enabled (default) */
testRule({
  config: [true],
  ruleName: name,

  accept: [
    {
      code: '.class { background-image: url("image.jpg"); background-repeat: no-repeat; }',
      description: 'background-image with background-repeat',
    },
    {
      code: '.class { mask-image: url("mask.svg"); mask-repeat: no-repeat; }',
      description: 'mask-image with mask-repeat',
    },
    {
      code: '.class { background: url("image.jpg") no-repeat; }',
      description: 'background shorthand includes repeat value',
    },
    {
      code: '.class { mask: url("mask.svg") repeat-x; }',
      description: 'mask shorthand includes repeat value',
    },
    {
      code: '.class { background: url(img.jpg) center repeat-y; }',
      description: 'background shorthand includes repeat-y value',
    },
    {
      code: '.class { background: url(img.jpg) center/cover no-repeat; }',
      description: 'background shorthand includes no-repeat value',
    },
  ],

  reject: [
    {
      code: '.class { background-image: url("image.jpg"); }',
      description: 'background-image without background-repeat',
      message: messages.rejectedBackground('.class'),
    },
    {
      code: '.class { mask-image: url("mask.svg"); }',
      description: 'mask-image without mask-repeat',
      message: messages.rejectedMask('.class'),
    },
  ],
});

/* Test when background-repeat is disabled and mask-repeat is enabled */
testRule({
  config: [true, { 'background-repeat': false }],
  ruleName: name,

  accept: [
    {
      code: '.class { background-image: url("image.jpg"); }',
      description:
        'background-image without background-repeat (check disabled)',
    },
    {
      code: '.class { mask-image: url("mask.svg"); mask-repeat: no-repeat; }',
      description: 'mask-image with mask-repeat',
    },
  ],

  reject: [
    {
      code: '.class { mask-image: url("mask.svg"); }',
      description: 'mask-image without mask-repeat (still checked)',
      message: messages.rejectedMask('.class'),
    },
  ],
});

/* Test when mask-repeat is disabled and background-repeat is enabled */
testRule({
  config: [true, { 'mask-repeat': false }],
  ruleName: name,

  accept: [
    {
      code: '.class { mask-image: url("mask.svg"); }',
      description: 'mask-image without mask-repeat (check disabled)',
    },
    {
      code: '.class { background-image: url("image.jpg"); background-repeat: no-repeat; }',
      description: 'background-image with background-repeat',
    },
  ],

  reject: [
    {
      code: '.class { background-image: url("image.jpg"); }',
      description: 'background-image without background-repeat (still checked)',
      message: messages.rejectedBackground('.class'),
    },
  ],
});

/* Test when both background-repeat and mask-repeat are disabled */
testRule({
  config: [true, { 'background-repeat': false, 'mask-repeat': false }],
  ruleName: name,

  accept: [
    {
      code: '.class { background-image: url("image.jpg"); }',
      description:
        'background-image without background-repeat (check disabled)',
    },
    {
      code: '.class { mask-image: url("mask.svg"); }',
      description: 'mask-image without mask-repeat (check disabled)',
    },
  ],
});

/* An option without a severity of its own takes the rule's */
testRule({
  config: [true, { severity: 'warning' }],
  ruleName: name,

  reject: [
    {
      code: '.class { background-image: url("image.jpg"); }',
      description: 'background-repeat takes the rule severity',
      message: messages.rejectedBackground('.class'),
      severity: 'warning',
    },
  ],
});

/* An option's own severity overrides the rule's */
testRule({
  config: [
    true,
    { 'background-repeat': [true, { severity: 'error' }], severity: 'warning' },
  ],
  ruleName: name,

  reject: [
    {
      code: '.class { background-image: url("image.jpg"); }',
      description: 'background-repeat takes its own severity',
      message: messages.rejectedBackground('.class'),
      severity: 'error',
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.class { background-image: url("image.jpg"); }',
    message: messages.rejectedBackground('.class'),
  },
  ruleName: name,
});

testNesting({
  // Each difference from the flat form is fixed in the rule's Milestone 4 audit
  differences: {
    coverage: {
      'Requirement in a nested `.b`':
        "It counts a nested rule's declarations as its own",
      'Requirement in `&:hover`':
        "It counts a nested rule's declarations as its own",
      'Requirement in a nested `@media`':
        'It ignores the condition the requirement is under',
      'Trigger in `& {}`, requirement in the parent':
        'It judges `& {}` as a separate element',
      'Trigger in `&.b`, requirement in the parent':
        'It judges `&.b` without the requirement its parent gives it',
      'Trigger in the parent, requirement in `&.b`':
        "It counts a nested rule's declarations as its own",
    },
    reject: {
      'Explicit `& .b`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'Compound `&.b`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'Implicit `.a { .b {} }`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'Parent after `.b &`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'Parent list `.p, .q { & .b {} }`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      '`&` inside `:is()`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'Two levels deep':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'Rule, `@supports`, then `&`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'SCSS `&__element`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'SCSS `#{&}`':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'SCSS variable before nesting':
        'It walks nested rules as its own, so an ancestor reports the container again',
      'Less `&-suffix`':
        'It walks nested rules as its own, so an ancestor reports the container again',
    },
  },
  pair: ['background-image: url("image.jpg")', 'background-repeat: no-repeat'],
  ruleName: name,
});
