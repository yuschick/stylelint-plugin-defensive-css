import { messages, name } from './meta';

const both = '"min-width" and "max-width"';
const minimum = '"min-width"';
const maximum = '"max-width"';

/* Limits from the width properties */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.field { field-sizing: content; min-width: 10ch; max-width: 100%; }',
      description: 'a minimum and a maximum',
    },
    {
      code: '.field { min-width: 10ch; max-width: 100%; field-sizing: content; }',
      description: 'the limits before the sizing',
    },
    {
      code: '.field { field-sizing: content; min-inline-size: 10ch; max-inline-size: 100%; }',
      description: 'logical limits',
    },
    {
      code: '.field { field-sizing: content; min-width: 10ch; max-inline-size: 100%; }',
      description: 'a physical and a logical limit',
    },
    {
      code: '.field { field-sizing: content; width: 100%; }',
      description: 'a width, which is both limits',
    },
    {
      code: '.field { field-sizing: content; inline-size: 20rem; }',
      description: 'a logical width',
    },
    {
      code: '.field { field-sizing: content; width: stretch; }',
      description: 'a width that fills the container',
    },
    {
      code: '.field { field-sizing: content; width: -webkit-fill-available; }',
      description: 'the prefixed width that fills the container',
    },
    {
      code: '.field { field-sizing: content; width: clamp(10ch, 50%, 40ch); }',
      description: 'a calculated width',
    },
    {
      code: '.field { field-sizing: content; min-width: min(100%, 10ch); max-width: calc(100% - 2rem); }',
      description: 'calculated limits',
    },
    {
      code: '.field { field-sizing: content; min-width: 0; max-width: none; }',
      description: 'limits that change nothing, which are an explicit choice',
    },
    {
      code: '.field { field-sizing: content; min-width: min-content; max-width: max-content; }',
      description: 'limits taken from the content, which are a choice too',
    },
    {
      code: '.field { field-sizing: content; flex: 1; min-width: 0; max-width: 100%; }',
      description: 'limits on a flex item',
    },
    {
      code: '.field { field-sizing: content; width: var(--width); }',
      description: 'a width that is unknown',
    },
    {
      code: '.field { field-sizing: content; min-width: var(--min); max-width: var(--max); }',
      description: 'limits that are unknown',
    },
    {
      code: '.field { field-sizing: content; width: inherit; }',
      description: 'an inherited width, which is unknown',
    },
    {
      code: '.field { field-sizing: fixed; }',
      description: 'the default sizing',
    },
    {
      code: '.field { field-sizing: var(--sizing); }',
      description: 'a sizing that is unknown',
    },
    {
      code: '.field { --field-sizing: content; }',
      description: 'a custom property with a similar name',
    },
    {
      code: '.field { /* field-sizing: content; */ color: red; }',
      description: 'a comment',
    },
  ],

  reject: [
    {
      code: '.none { «field-sizing: content»; }',
      description: 'no limits',
      message: messages.rejected(both, '.none'),
    },
    {
      code: '.important { «field-sizing: content» !important; }',
      description: 'an important declaration, reported without the flag',
      message: messages.rejected(both, '.important'),
    },
    {
      code: '.min { «field-sizing: content»; min-width: 10ch; }',
      description: 'only a minimum, so a long value overflows',
      message: messages.rejected(maximum, '.min'),
    },
    {
      code: '.max { «field-sizing: content»; max-width: 100%; }',
      description: 'only a maximum, so an empty field collapses',
      message: messages.rejected(minimum, '.max'),
    },
    {
      code: '.logical-min { «field-sizing: content»; min-inline-size: 10ch; }',
      description: 'only a logical minimum',
      message: messages.rejected(maximum, '.logical-min'),
    },
    {
      code: '.logical-max { «field-sizing: content»; max-inline-size: 100%; }',
      description: 'only a logical maximum',
      message: messages.rejected(minimum, '.logical-max'),
    },
    {
      code: '.height { «field-sizing: content»; min-height: 3lh; max-height: 10lh; }',
      description: 'only limits on the height, so the width still collapses',
      message: messages.rejected(both, '.height'),
    },
    {
      code: '.block-size { «field-sizing: content»; block-size: 3lh; }',
      description: 'only a logical height',
      message: messages.rejected(both, '.block-size'),
    },
    {
      code: '.auto { «field-sizing: content»; width: auto; }',
      description: 'an automatic width',
      message: messages.rejected(both, '.auto'),
    },
    {
      code: '.fit { «field-sizing: content»; width: fit-content; }',
      description: 'a width taken from the content',
      message: messages.rejected(both, '.fit'),
    },
    {
      code: '.moz-fit { «field-sizing: content»; width: -moz-fit-content; }',
      description: 'a prefixed width taken from the content',
      message: messages.rejected(both, '.moz-fit'),
    },
    {
      code: '.reset { «field-sizing: content»; width: unset; }',
      description: 'a width that resets to the default',
      message: messages.rejected(both, '.reset'),
    },
    {
      code: '.auto-min { «field-sizing: content»; width: auto; min-width: 10ch; }',
      description: 'an automatic width beside a minimum',
      message: messages.rejected(maximum, '.auto-min'),
    },
    {
      code: '.flex { «field-sizing: content»; flex: 1; }',
      description: 'a flex item, which says nothing about its limits',
      message: messages.rejected(both, '.flex'),
    },
    {
      code: '.flex-min { «field-sizing: content»; flex: 1; min-width: 0; }',
      description: 'a flex item with only a minimum',
      message: messages.rejected(maximum, '.flex-min'),
    },
  ],
});

/* Selects, which are as wide as their longest option without it */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    { code: 'select { field-sizing: content; }', description: 'a select' },
    {
      code: '.filters > SELECT.sort:hover { field-sizing: content; }',
      description: 'a select with more to its selector',
    },
    {
      code: 'select.a, .b select { field-sizing: content; }',
      description: 'a list of selects',
    },
    {
      code: ':where(select) { field-sizing: content; }',
      description: 'a select inside :where()',
    },
    {
      code: '.form :is(select.a, select.b) { field-sizing: content; }',
      description: 'only selects inside :is()',
    },
    {
      code: '.form { select { field-sizing: content; } }',
      description: 'a nested select',
    },
    {
      code: 'select { &.wide { field-sizing: content; } }',
      description: 'a rule that narrows a select',
    },
  ],

  reject: [
    {
      code: 'textarea, select { «field-sizing: content»; }',
      description: 'a list with another field in it',
      message: messages.rejected(both, 'textarea, select'),
    },
    {
      code: ':is(input, select) { «field-sizing: content»; }',
      description: 'another field inside :is()',
      message: messages.rejected(both, ':is(input, select)'),
    },
    {
      code: 'input:not(select) { «field-sizing: content»; }',
      description: 'a select that is excluded',
      message: messages.rejected(both, 'input:not(select)'),
    },
    {
      code: 'select + input { «field-sizing: content»; }',
      description: 'a field beside a select',
      message: messages.rejected(both, 'select + input'),
    },
    {
      code: '.select { «field-sizing: content»; }',
      description: 'a class, whose element is unknown',
      message: messages.rejected(both, '.select'),
    },
  ],
});

/* Limits from other rules and conditions */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.field { width: 100%; &.auto { field-sizing: content; } }',
      description: 'a parent that the rule narrows',
    },
    {
      code: '.field { min-width: 10ch; &:focus { field-sizing: content; max-width: 100%; } }',
      description: 'a minimum from the parent and a maximum of its own',
    },
    {
      code: '.field { field-sizing: content; & { width: 100%; } }',
      description: 'a nested rule for the same element',
    },
    {
      code: '.field { width: 100%; @supports (field-sizing: content) { field-sizing: content; } }',
      description: 'sizing behind a support check',
    },
    {
      code: '@media (width > 40em) { .field { field-sizing: content; width: 100%; } }',
      description: 'both in the same condition',
    },
    {
      code: '@keyframes grow { to { field-sizing: content; } }',
      description: 'a keyframe',
    },
  ],

  reject: [
    {
      code: '.wide { «field-sizing: content»; @media (width > 40em) { width: 100%; } }',
      description: 'a width that applies only on a wide screen',
      message: messages.rejected(both, '.wide'),
    },
    {
      code: '.wide-max { «field-sizing: content»; min-width: 10ch; @media (width > 40em) { max-width: 40ch; } }',
      description: 'a maximum that applies only on a wide screen',
      message: messages.rejected(maximum, '.wide-max'),
    },
    {
      code: '.form { width: 100%; & .child { «field-sizing: content»; } }',
      description: 'a width on an ancestor, which is another element',
      message: messages.rejected(both, '& .child'),
    },
    {
      code: '.one { «field-sizing: content»; } .one { width: 100%; }',
      description: 'a width in a separate rule',
      message: messages.rejected(both, '.one'),
    },
  ],
});

/* The ignore option */
testRule({
  config: [true, { ignore: ['.auto', /^\.u-/] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.auto { field-sizing: content; }',
      description: 'an ignored selector',
    },
    {
      code: '.u-sizing { field-sizing: content; }',
      description: 'an ignored utility class',
    },
  ],

  reject: [
    {
      code: '.auto, .field { «field-sizing: content»; }',
      description: 'a list with a selector that is not ignored',
      message: messages.rejected(both, '.auto, .field'),
    },
  ],
});

testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: '.field { field-sizing: $sizing; }',
      description: 'an SCSS variable as the sizing',
    },
    {
      code: '.field { field-sizing: content; width: $width; }',
      description: 'an SCSS variable as the width',
    },
    {
      code: '.field { field-sizing: content; @include limits; }',
      description: 'a mixin that may set the limits',
    },
    {
      code: '%field { field-sizing: content; }',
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
      code: '.field { field-sizing: content; width: @width; }',
      description: 'a Less variable as the width',
    },
    {
      code: '.field() { field-sizing: content; }',
      description: 'a mixin, which styles whatever calls it',
    },
  ],
});

testStandardOptions({
  ignore: '.field',
  reject: {
    code: '.field { field-sizing: content; }',
    message: messages.rejected(both, '.field'),
  },
  ruleName: name,
});

testNesting({
  pair: ['field-sizing: content', 'width: 100%'],
  ruleName: name,
});
