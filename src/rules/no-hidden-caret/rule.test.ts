import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.field { caret-color: auto; }',
      description: 'the default caret',
    },
    {
      code: '.field { caret-color: rebeccapurple; }',
      description: 'a visible color',
    },
    {
      code: '.field { caret-color: currentColor; }',
      description: 'the color of the text',
    },
    {
      code: '.field { caret-color: #000; }',
      description: 'a hex color of three digits, which has no alpha',
    },
    {
      code: '.field { caret-color: rgb(0 0 0 / 0.5); }',
      description: 'a caret that is only partly transparent',
    },
    {
      code: '.field { caret-color: rgb(0 0 0); }',
      description: 'a color function without an alpha',
    },
    {
      code: '.field { caret: block manual; }',
      description: 'the shorthand without a color',
    },
    {
      code: '.field { caret-color: var(--caret); }',
      description: 'a var() whose value is unknown',
    },
    {
      code: '.field { caret-color: var(--caret, transparent); }',
      description: 'a fallback, which may never be used',
    },
    {
      code: '.field { caret-color: rgb(0 0 0 / var(--alpha)); }',
      description: 'an alpha that is unknown',
    },
    {
      code: '.field { caret-color: light-dark(transparent, black); }',
      description: 'a color that depends on the color scheme',
    },
    {
      code: '.field { caret-color: color-mix(in srgb, red 0%, transparent); }',
      description: 'a mixed color, which the plugin does not calculate',
    },
    {
      code: '.field { color: transparent; }',
      description: 'transparent text, which is another property',
    },
    {
      code: '.field { --caret-color: transparent; }',
      description: 'a custom property with a similar name',
    },
    {
      code: '.field { content: "caret-color: transparent"; }',
      description: 'the declaration inside a string',
    },
    {
      code: '.field { /* caret-color: transparent; */ }',
      description: 'the declaration inside a comment',
    },
    {
      code: '@keyframes blink { 50% { caret-color: transparent; } }',
      description: 'a keyframe, which hides the caret only for a moment',
    },
  ],

  reject: [
    {
      code: '.field { caret-color: «transparent»; }',
      description: 'a transparent caret, reported on the color',
      message: messages.rejected('transparent'),
    },
    {
      code: '.field { Caret-Color: «Transparent» !important; }',
      description: 'mixed case and !important',
      message: messages.rejected('Transparent'),
    },
    {
      code: '.field { caret-color: «#0000»; }',
      description: 'a short hex color with zero alpha, as minifiers write it',
      message: messages.rejected('#0000'),
    },
    {
      code: '.field { caret-color: «#ff000000»; }',
      description: 'a long hex color with zero alpha',
      message: messages.rejected('#ff000000'),
    },
    {
      code: '.field { caret-color: «rgb(0 0 0 / 0%)»; }',
      description: 'a zero alpha after a slash',
      message: messages.rejected('rgb(0 0 0 / 0%)'),
    },
    {
      code: '.field { caret-color: «rgba(0, 0, 0, 0)»; }',
      description: 'a zero alpha as the fourth argument',
      message: messages.rejected('rgba(0, 0, 0, 0)'),
    },
    {
      code: '.field { caret-color: «oklch(0.5 0.1 20 / 0)»; }',
      description: 'a newer color function',
      message: messages.rejected('oklch(0.5 0.1 20 / 0)'),
    },
    {
      code: '.field { caret-color: /* hide */ «transparent»; }',
      description: 'a comment before the color',
      message: messages.rejected('transparent'),
    },
    {
      code: '.field { caret: block «transparent» manual; }',
      description: 'the shorthand, reported on its color',
      message: messages.rejected('transparent'),
    },
    {
      code: '.form { .field { @media (hover) { caret-color: «transparent»; } } }',
      description: 'a nested field in a media query',
      message: messages.rejected('transparent'),
    },
    {
      code: 'body { caret-color: «transparent»; }',
      description: 'an ancestor, because fields inherit the color',
      message: messages.rejected('transparent'),
    },
  ],
});

/* Fields nobody types in */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: 'input:disabled { caret-color: transparent; }',
      description: 'a disabled field',
    },
    {
      code: 'input:read-only { caret-color: transparent; }',
      description: 'a read-only field',
    },
    {
      code: 'input[disabled] { caret-color: transparent; }',
      description: 'the disabled attribute',
    },
    {
      code: '.input[readonly] { caret-color: transparent; }',
      description: 'the readonly attribute',
    },
    {
      code: 'input[disabled="false"] { caret-color: transparent; }',
      description: 'the disabled attribute, which disables with any value',
    },
    {
      code: '.input[aria-disabled] { caret-color: transparent; }',
      description: 'aria-disabled without a value',
    },
    {
      code: '.input[aria-readonly="true"] { caret-color: transparent; }',
      description: 'aria-readonly set to true',
    },
    {
      code: 'fieldset:disabled input { caret-color: transparent; }',
      description: 'a field in a disabled fieldset, which is disabled too',
    },
    {
      code: ':is(input, textarea):is(:disabled, :read-only) { caret-color: transparent; }',
      description: 'the states in :is()',
    },
    {
      code: 'input:not(:not(:disabled)) { caret-color: transparent; }',
      description: 'a double negation',
    },
    {
      code: 'input:not(:enabled) { caret-color: transparent; }',
      description: 'a disabled field, written as not enabled',
    },
    {
      code: 'input:NOT( :Read-Write ) { caret-color: transparent; }',
      description: 'a read-only field, written as not read-write',
    },
    {
      code: 'input:not(.a, :enabled) { caret-color: transparent; }',
      description: 'a list that leaves out every enabled field',
    },
    {
      code: 'input:disabled, textarea[readonly] { caret-color: transparent; }',
      description: 'a list where nobody types in any of the fields',
    },
    {
      code: 'input { &:disabled { caret-color: transparent; } }',
      description: 'a nested state',
    },
    {
      code: 'input:disabled { @media (hover) { caret-color: transparent; } }',
      description: 'a condition inside a disabled field',
    },
    {
      code: 'input:disabled { &.large { caret-color: transparent; } }',
      description: 'a nested rule whose parent is disabled',
    },
  ],

  reject: [
    {
      code: 'input:not(:disabled) { caret-color: «transparent»; }',
      description: 'every field but the disabled ones',
      message: messages.rejected('transparent'),
    },
    {
      code: 'input:enabled { caret-color: «transparent»; }',
      description: 'an enabled field',
      message: messages.rejected('transparent'),
    },
    {
      code: 'input:not(:not(:enabled)) { caret-color: «transparent»; }',
      description: 'an enabled field, negated twice',
      message: messages.rejected('transparent'),
    },
    {
      code: 'input:not(.a:enabled) { caret-color: «transparent»; }',
      description: 'only some enabled fields left out',
      message: messages.rejected('transparent'),
    },
    {
      code: 'input:not([readonly]) { caret-color: «transparent»; }',
      description: 'every field but the read-only ones',
      message: messages.rejected('transparent'),
    },
    {
      code: '.input[aria-disabled="false"] { caret-color: «transparent»; }',
      description: 'aria-disabled set to false',
      message: messages.rejected('transparent'),
    },
    {
      code: 'input, input:disabled { caret-color: «transparent»; }',
      description: 'a list where someone can type in one of the fields',
      message: messages.rejected('transparent'),
    },
    {
      code: '.a, .b:disabled { &.c { caret-color: «transparent»; } }',
      description: 'a parent list where one field is not disabled',
      message: messages.rejected('transparent'),
    },
    {
      code: '.is-disabled { caret-color: «transparent»; }',
      description: 'a class that only looks like a state',
      message: messages.rejected('transparent'),
    },
    {
      code: 'input:enabled { caret-color: «transparent»; }',
      description: 'an enabled field',
      message: messages.rejected('transparent'),
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { ignore: ['/\\.otp-input$/', '.command'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.otp-input { caret-color: transparent; }',
      description: 'a selector that matches the regular expression',
    },
    {
      code: '.otp { .otp-input { caret-color: transparent; } }',
      description: 'a nested selector, compared as `.otp .otp-input`',
    },
    {
      code: '.command { caret: transparent; }',
      description: 'an exact selector and the shorthand',
    },
    {
      code: '.command, .otp-input { caret-color: transparent; }',
      description: 'a list where every selector is ignored',
    },
  ],

  reject: [
    {
      code: '.otp-input-label { caret-color: transparent; }',
      description: 'a longer class name',
      message: messages.rejected('transparent'),
    },
    {
      code: '.command .field { caret-color: transparent; }',
      description: 'a field inside an ignored one',
      message: messages.rejected('transparent'),
    },
    {
      code: '.command, .field { caret-color: transparent; }',
      description: 'a list where one selector is not ignored',
      message: messages.rejected('transparent'),
    },
    {
      code: '.command, .field:disabled, .search { caret-color: transparent; }',
      description: 'a list with an ignored, a disabled and an ordinary field',
      message: messages.rejected('transparent'),
    },
  ],
});

/* What only a preprocessor can read */
testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: '.field { caret-color: $transparent; }',
      description: 'an SCSS variable',
    },
    {
      code: '.field { caret-color: rgba($color, 0); }',
      description: 'an SCSS color whose arguments are unknown',
    },
    {
      code: '%hidden-caret { caret-color: transparent; }',
      description: 'a placeholder, which styles whatever extends it',
    },
    {
      code: '@mixin hidden-caret { caret-color: transparent; }',
      description: 'a mixin, which styles whatever includes it',
    },
  ],
});

testRule({
  config: [true],
  parsers: ['less'],
  ruleName: name,

  accept: [
    {
      code: '.field { caret-color: @transparent; }',
      description: 'a Less variable',
    },
    {
      code: '.hidden-caret() { caret-color: transparent; }',
      description: 'a mixin, which styles whatever calls it',
    },
  ],
});

testStandardOptions({
  ignore: '.field',
  reject: {
    code: '.field { caret-color: transparent; }',
    message: messages.rejected('transparent'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'caret-color: auto', selector: '.field' },
  reject: { body: 'caret-color: transparent', selector: '.field' },
  ruleName: name,
});
