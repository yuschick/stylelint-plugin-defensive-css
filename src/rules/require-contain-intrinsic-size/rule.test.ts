import { messages, name } from './meta';

/* Heights in the same rule */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { content-visibility: auto; contain-intrinsic-size: auto 500px; }',
      description: 'a size the browser updates once it has seen the content',
    },
    {
      code: '.a { content-visibility: auto; contain-intrinsic-size: 500px; }',
      description: 'a fixed size',
    },
    {
      code: '.a { content-visibility: auto; contain-intrinsic-size: auto 300px auto 500px; }',
      description: 'a width and a height',
    },
    {
      code: '.a { content-visibility: auto; contain-intrinsic-height: auto 500px; }',
      description: 'only the height',
    },
    {
      code: '.a { content-visibility: auto; contain-intrinsic-block-size: auto 500px; }',
      description: 'the logical height',
    },
    {
      code: '.a { contain-intrinsic-size: auto 500px; content-visibility: auto; }',
      description: 'the size before the visibility',
    },
    {
      code: '.a { content-visibility: auto; contain-intrinsic-size: none; }',
      description: 'none, which is an explicit choice',
    },
    {
      code: '.a { content-visibility: auto; contain-intrinsic-size: 0; }',
      description: 'zero, which is an explicit choice',
    },
    {
      code: '.a { content-visibility: auto; contain-intrinsic-size: var(--size); }',
      description: 'a size that is unknown',
    },
    {
      code: '.a { content-visibility: auto; height: 20px; }',
      description: 'a set height',
    },
    {
      code: '.a { content-visibility: auto; block-size: 20px; }',
      description: 'a set logical height',
    },
    {
      code: '.a { content-visibility: auto; height: calc(2lh + 1rem); }',
      description: 'a calculated height',
    },
    {
      code: '.a { content-visibility: auto; height: var(--height); }',
      description: 'a height that is unknown',
    },
    {
      code: '.a { content-visibility: auto; aspect-ratio: 16 / 9; }',
      description: 'an aspect ratio, which gives a height from the width',
    },
    {
      code: '.a { content-visibility: auto; aspect-ratio: auto 16 / 9; }',
      description: 'an aspect ratio for when the content has none',
    },
    {
      code: '.a { content-visibility: auto; aspect-ratio: var(--ratio); }',
      description: 'an aspect ratio that is unknown',
    },
    {
      code: '.a { content-visibility: auto; min-height: 20rem; }',
      description: 'a minimum height',
    },
    {
      code: '.a { content-visibility: auto; min-block-size: 20rem; }',
      description: 'a logical minimum height',
    },
    {
      code: '.a { content-visibility: auto; height: auto; min-height: 20rem; }',
      description: 'a minimum beside an automatic height',
    },
    {
      code: '.a { content-visibility: hidden; }',
      description: 'content that stays hidden until it is changed',
    },
    {
      code: '.a { content-visibility: visible; }',
      description: 'the default',
    },
    {
      code: '.a { content-visibility: var(--visibility); }',
      description: 'a visibility that is unknown',
    },
    {
      code: '.a { --content-visibility: auto; }',
      description: 'a custom property with a similar name',
    },
    {
      code: '.a { /* content-visibility: auto; */ color: red; }',
      description: 'a comment',
    },
  ],

  reject: [
    {
      code: '.none { «content-visibility: auto»; }',
      description: 'nothing reserved',
      message: messages.rejected('.none'),
    },
    {
      code: '.important { «content-visibility: auto» !important; }',
      description: 'an important declaration, reported without the flag',
      message: messages.rejected('.important'),
    },
    {
      code: '.auto { «content-visibility: auto»; height: auto; }',
      description:
        'an automatic height, which is zero while the content is skipped',
      message: messages.rejected('.auto'),
    },
    {
      code: '.fit { «content-visibility: auto»; block-size: fit-content; }',
      description: 'a height taken from the content',
      message: messages.rejected('.fit'),
    },
    {
      code: '.reset { «content-visibility: auto»; height: unset; }',
      description: 'a height that resets to the default',
      message: messages.rejected('.reset'),
    },
    {
      code: '.max { «content-visibility: auto»; max-height: 20rem; }',
      description: 'only a maximum height',
      message: messages.rejected('.max'),
    },
    {
      code: '.width { «content-visibility: auto»; contain-intrinsic-width: 500px; }',
      description: 'only a reserved width',
      message: messages.rejected('.width'),
    },
    {
      code: '.inline { «content-visibility: auto»; contain-intrinsic-inline-size: 500px; }',
      description: 'only a reserved logical width',
      message: messages.rejected('.inline'),
    },
    {
      code: '.ratio { «content-visibility: auto»; aspect-ratio: auto; }',
      description: 'an automatic aspect ratio, which depends on the content',
      message: messages.rejected('.ratio'),
    },
    {
      code: '.contain { «content-visibility: auto»; contain: strict; }',
      description: 'containment without a size',
      message: messages.rejected('.contain'),
    },
  ],
});

/* Heights from other rules and conditions */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { min-height: 20rem; &.b { content-visibility: auto; } }',
      description: 'a parent that the rule narrows',
    },
    {
      code: '.a { content-visibility: auto; & { contain-intrinsic-size: auto 500px; } }',
      description: 'a nested rule for the same element',
    },
    {
      code: '.a { contain-intrinsic-size: auto 500px; @media (width > 40em) { content-visibility: auto; } }',
      description: 'visibility under a condition',
    },
    {
      code: '@supports (content-visibility: auto) { .a { content-visibility: auto; contain-intrinsic-size: auto 500px; } }',
      description: 'both in the same condition',
    },
    {
      code: '@keyframes show { to { content-visibility: auto; } }',
      description: 'a keyframe',
    },
  ],

  reject: [
    {
      code: '.wide { «content-visibility: auto»; @media (width > 40em) { contain-intrinsic-size: auto 500px; } }',
      description: 'a size that applies only on a wide screen',
      message: messages.rejected('.wide'),
    },
    {
      code: '.list { height: 20rem; & .item { «content-visibility: auto»; } }',
      description: 'a height on an ancestor, which is another element',
      message: messages.rejected('& .item'),
    },
    {
      code: '.one { «content-visibility: auto»; } .one { height: 20rem; }',
      description: 'a height in a separate rule',
      message: messages.rejected('.one'),
    },
  ],
});

/* The ignore option */
testRule({
  config: [true, { ignore: ['.content-auto', /^\.u-/] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.content-auto { content-visibility: auto; }',
      description: 'an ignored selector',
    },
    {
      code: '.u-skip { content-visibility: auto; }',
      description: 'an ignored utility class',
    },
  ],

  reject: [
    {
      code: '.content-auto, .section { «content-visibility: auto»; }',
      description: 'a list with a selector that is not ignored',
      message: messages.rejected('.content-auto, .section'),
    },
  ],
});

testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: '.a { content-visibility: $visibility; }',
      description: 'an SCSS variable as the visibility',
    },
    {
      code: '.a { content-visibility: auto; height: $height; }',
      description: 'an SCSS variable as the height',
    },
    {
      code: '.a { content-visibility: auto; @include reserve; }',
      description: 'a mixin that may reserve the height',
    },
    {
      code: '%section { content-visibility: auto; }',
      description: 'a placeholder, which styles whatever extends it',
    },
  ],
});

testRule({
  config: [true],
  parsers: ['less'],
  ruleName: name,

  accept: [
    {
      code: '.a { content-visibility: auto; height: @height; }',
      description: 'a Less variable as the height',
    },
    {
      code: '.section() { content-visibility: auto; }',
      description: 'a mixin, which styles whatever calls it',
    },
  ],
});

testStandardOptions({
  ignore: '.section',
  reject: {
    code: '.section { content-visibility: auto; }',
    message: messages.rejected('.section'),
  },
  ruleName: name,
});

testNesting({
  pair: ['content-visibility: auto', 'contain-intrinsic-size: auto 500px'],
  ruleName: name,
});
