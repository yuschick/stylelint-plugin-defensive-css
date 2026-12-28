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
      code: '.field { field-sizing: content; min-width: 100%; max-width: max-content; width: 50%; }',
      description: 'a width beside a limit that does nothing',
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
      code: '.zero { «field-sizing: content»; min-width: 0; max-width: 100%; }',
      description: 'a minimum of zero',
      message: messages.rejected(minimum, '.zero'),
    },
    {
      code: '.zero-unit { «field-sizing: content»; min-width: 0px; max-width: 100%; }',
      description: 'a minimum of zero with a unit',
      message: messages.rejected(minimum, '.zero-unit'),
    },
    {
      code: '.no-op { «field-sizing: content»; min-width: auto; max-width: none; }',
      description: 'the initial values',
      message: messages.rejected(both, '.no-op'),
    },
    {
      code: '.keywords { «field-sizing: content»; min-width: min-content; max-width: max-content; }',
      description: 'limits taken from the content',
      message: messages.rejected(both, '.keywords'),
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
      code: '.reset { «field-sizing: content»; width: unset; min-width: initial; max-width: revert; }',
      description: 'values that reset to the default',
      message: messages.rejected(both, '.reset'),
    },
  ],
});

/* Limits from a flex container */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.field { field-sizing: content; flex: 1; min-width: 0; }',
      description: 'a flex item that fills its row and may shrink',
    },
    {
      code: '.field { field-sizing: content; flex: 1; min-inline-size: 0; }',
      description: 'the same with a logical property',
    },
    {
      code: '.field { field-sizing: content; flex: 1; min-width: 10ch; }',
      description: 'any minimum lets a flex item shrink that far',
    },
    {
      code: '.field { field-sizing: content; flex: auto; min-width: 0; }',
      description: 'the auto keyword, which is 1 1 auto',
    },
    {
      code: '.field { field-sizing: content; flex: 1 1 auto; min-width: 0; }',
      description: 'all three values',
    },
    {
      code: '.field { field-sizing: content; flex: 1 100%; min-width: 0; }',
      description: 'a basis as the second value',
    },
    {
      code: '.field { field-sizing: content; flex: 10rem; min-width: 0; }',
      description: 'only a basis, which grows by 1',
    },
    {
      code: '.field { field-sizing: content; flex: 1 0 0; min-width: 0; }',
      description: 'no shrinking, but it starts from nothing',
    },
    {
      code: '.field { field-sizing: content; flex: 1 0; min-width: 0; }',
      description: 'no shrinking, with the default basis of zero',
    },
    {
      code: '.field { field-sizing: content; flex-grow: 1; min-width: 0; }',
      description: 'the longhand',
    },
    {
      code: '.field { field-sizing: content; flex: 1; max-width: 100%; }',
      description: 'growing as the minimum, beside a maximum',
    },
    {
      code: '.field { field-sizing: content; flex: var(--flex); min-width: 0; }',
      description: 'a flex value that is unknown',
    },
    {
      code: '.field { field-sizing: content; flex-grow: var(--grow); min-width: 0; }',
      description: 'a longhand that is unknown',
    },
  ],

  reject: [
    {
      code: '.grow { «field-sizing: content»; flex: 1; }',
      description: 'a flex item is never narrower than its content by default',
      message: messages.rejected(maximum, '.grow'),
    },
    {
      code: '.grow-auto { «field-sizing: content»; flex: 1; min-width: auto; }',
      description: 'the default minimum, written out',
      message: messages.rejected(maximum, '.grow-auto'),
    },
    {
      code: '.grow-content { «field-sizing: content»; flex: 1; min-width: min-content; }',
      description: 'a minimum taken from the content',
      message: messages.rejected(maximum, '.grow-content'),
    },
    {
      code: '.rigid { «field-sizing: content»; flex: 1 0 auto; min-width: 0; }',
      description: 'an item that starts from its content and never shrinks',
      message: messages.rejected(maximum, '.rigid'),
    },
    {
      code: '.no-grow { «field-sizing: content»; flex: 0 1 auto; min-width: 0; }',
      description: 'an item that never grows, so it collapses',
      message: messages.rejected(both, '.no-grow'),
    },
    {
      code: '.flex-none { «field-sizing: content»; flex: none; min-width: 0; }',
      description: 'the none keyword, which is 0 0 auto',
      message: messages.rejected(both, '.flex-none'),
    },
    {
      code: '.grow-zero { «field-sizing: content»; flex-grow: 0; max-width: 100%; }',
      description: 'a longhand of zero',
      message: messages.rejected(minimum, '.grow-zero'),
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
      code: '.field { field-sizing: content; flex: $grow 1 0; min-width: 0; }',
      description: 'an SCSS variable in flex',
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
