import { messages, name } from './meta';

/* Test when both background-repeat and mask-repeat are enabled (default) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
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
      code: '.class { «background-image: url("image.jpg")»; }',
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

/* An image is a `url()` or `image-set()`, read from the parsed value */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { background-image: none; }',
      description: 'no image',
    },
    {
      code: '.a { background-image: linear-gradient(red, blue); }',
      description: 'a gradient, which has no size of its own and fills the box',
    },
    {
      code: '.a { background: linear-gradient(red, blue); }',
      description: 'a gradient in the shorthand',
    },
    {
      code: '.a { background-image: var(--image); }',
      description: 'an image from a custom property, which is unknown',
    },
    {
      code: '.a { background: red; }',
      description: 'a shorthand without an image',
    },
    {
      code: '.a { background: "url(a.png)"; }',
      description: 'url( only inside a string',
    },
    {
      code: '.a { background: red /* url(a.png) */; }',
      description: 'url( only inside a comment',
    },
    {
      code: '.a { background: url(a.png), url(b.png); background-repeat: no-repeat; }',
      description: 'one background-repeat value repeats across every layer',
    },
    {
      code: '.a { background: url(a.png) no-repeat, url(b.png) repeat-x; }',
      description: 'every image layer sets its repeat',
    },
    {
      code: '.a { background: url(a.png) no-repeat, linear-gradient(red, blue); }',
      description: 'a gradient layer needs no repeat',
    },
    {
      code: '.a { background: url(a.png) var(--repeat); }',
      description: 'a custom property may set the repeat',
    },
    {
      code: '.a { background: no-repeat; background-image: url(a.png); }',
      description: 'a shorthand without an image that sets the repeat',
    },
    {
      code: '.a { background-image: url(a.png); background: var(--background); }',
      description: 'a shorthand from a custom property may set the repeat',
    },
    {
      code: '.a { --background-image: url(a.png); }',
      description: 'a custom property is never background-image',
    },
  ],

  reject: [
    {
      code: '.a { «background-image: image-set("a.png" 1x, "a-2x.png" 2x)»; }',
      description: 'image-set() is an image',
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.a { «background-image: linear-gradient(red, blue), url(a.png)»; }',
      description: 'an image among gradients',
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.a { «background: url(a.png) center»; }',
      description: 'an image in the shorthand without a repeat',
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.a { «background: url(a.png), url(b.png) no-repeat»; }',
      description: 'the first image layer has no repeat',
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.a { «background: var(--layer), url(b.png)»; }',
      description:
        "a custom property in another layer cannot set this layer's repeat",
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.a { «mask: url(a.svg), url(b.svg) no-repeat»; }',
      description: 'each mask layer needs its repeat too',
      message: messages.rejectedMask('.a'),
    },
    {
      code: '.a { «background-image: url(a.png)» !important; }',
      description: 'the range leaves out `!important`',
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.a { «background-image: url(a.png)»; «mask-image: url(a.svg)»; }',
      description: 'both are reported in one run',
      warnings: [
        { message: messages.rejectedBackground('.a') },
        { message: messages.rejectedMask('.a') },
      ],
    },
  ],
});

/* Pairing: the repeat must apply wherever the image does, on the same element */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { background-image: url(a.png); & { background-repeat: no-repeat; } }',
      description: 'the repeat in `& {}`, the same element',
    },
    {
      code: '.a { background-repeat: no-repeat; &.b { background-image: url(a.png); } }',
      description: 'the image in `&.b`, which is also `.a`',
    },
    {
      code: '.a { @media (min-width: 40em) { background-image: url(a.png); background-repeat: no-repeat; } }',
      description: 'the image and the repeat share one condition',
    },
    {
      code: '.a { background-image: url(a.png); @include no-repeat; }',
      description: 'an @include the plugin cannot read may set the repeat',
    },
  ],

  reject: [
    {
      code: '.a { «background-image: url(a.png)»; .b { background-repeat: no-repeat; } }',
      description: 'the repeat on a nested descendant',
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.a { «background-image: url(a.png)»; &:hover { background-repeat: no-repeat; } }',
      description: 'the repeat only on hover',
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.a { «background-image: url(a.png)»; @media (min-width: 40em) { background-repeat: no-repeat; } }',
      description: 'the repeat only from 40em',
      message: messages.rejectedBackground('.a'),
    },
    {
      code: '.p { & .a { «background-image: url(a.png)»; } }',
      description: 'a nested rule is reported once, not once per ancestor',
      message: messages.rejectedBackground('& .a'),
    },
    {
      code: '@keyframes k { from { background-image: url(a.png); } } .a { «background-image: url(a.png)»; }',
      description: 'a keyframe is not an element, while the rule after it is',
      message: messages.rejectedBackground('.a'),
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
  toggles: {
    'background-repeat': '.class { background-image: url("image.jpg"); }',
    'mask-repeat': '.class { mask-image: url("image.jpg"); }',
  },
});

testNesting({
  pair: ['background-image: url("image.jpg")', 'background-repeat: no-repeat'],
  ruleName: name,
});
