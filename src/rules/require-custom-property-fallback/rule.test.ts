import { messages, name } from './meta';

/* Test when there is no 'ignore' option passed (default) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { color: var(--primary-color, blue); }',
      description: 'custom property with fallback',
    },
    {
      code: '.class { padding: var(--spacing, 1rem); }',
      description: 'custom property with fallback value',
    },
    {
      code: '.class { color: blue; }',
      description: 'no custom properties used',
    },
    {
      code: '.class { margin: var(--m-top, 10px) var(--m-right, 20px); }',
      description: 'multiple custom properties with fallbacks',
    },
    {
      code: '.class { /* var(--comment) */ color: blue; }',
      description: 'custom property in comment',
    },
  ],

  reject: [
    {
      code: '.class { color: var(--primary-color); }',
      description: 'custom property without fallback',
      message: messages.rejected('var(--primary-color)'),
    },
    {
      code: '.class { padding: var(--spacing); }',
      description: 'custom property without fallback value',
      message: messages.rejected('var(--spacing)'),
    },
    {
      code: '.class { margin: var(--m-top) var(--m-right, 20px); }',
      description: 'multiple properties, one missing fallback',
      message: messages.rejected('var(--m-top)'),
    },
    {
      code: '.class { border: 1px solid var(--border-color); }',
      description: 'custom property in shorthand without fallback',
      message: messages.rejected('var(--border-color)'),
    },
    {
      code: '.class { color: var(--a) var(--b) var(--c); }',
      description: 'multiple properties without fallbacks',
      warnings: [
        { message: messages.rejected('var(--a)') },
        { message: messages.rejected('var(--b)') },
        { message: messages.rejected('var(--c)') },
      ],
    },
  ],
});

/* Test when 'ignore' is an array of strings written as regular expressions */
testRule({
  caseVariants: true,
  config: [true, { ignore: ['/^var\\(--color-/', '/^var\\(--THEME-/i'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { color: var(--color-primary); }',
      description: 'ignored pattern --color-* without fallback',
    },
    {
      code: '.class { background: var(--theme-background); }',
      description: 'ignored pattern --theme-* without fallback',
    },
    {
      code: '.class { padding: var(--spacing, 1rem); }',
      description: 'non-ignored property with fallback',
    },
  ],

  reject: [
    {
      code: '.class { padding: var(--spacing); }',
      description: 'non-ignored property without fallback',
      message: messages.rejected('var(--spacing)'),
    },
    {
      code: '.class { margin: var(--margin-top); }',
      description: 'property not matching ignore pattern',
      message: messages.rejected('var(--margin-top)'),
    },
  ],
});

/* Test when 'ignore' is an array of regular expressions */
testRule({
  caseVariants: true,
  config: [true, { ignore: [/var\(--color-.*\)/, /var\(--size-.*\)/] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { color: var(--color-primary); }',
      description: 'RegExp ignored pattern --color-* without fallback',
    },
    {
      code: '.class { font-size: var(--size-large); }',
      description: 'RegExp ignored pattern --size-* without fallback',
    },
  ],

  reject: [
    {
      code: '.class { padding: var(--padding-top); }',
      description: 'property not matching RegExp ignore pattern',
      message: messages.rejected('var(--padding-top)'),
    },
  ],
});

/* Test when 'ignore' is an array of strings and regular expressions */
testRule({
  caseVariants: true,
  config: [true, { ignore: ['var(--exact-match)', /var\(--pattern-.*\)/] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { color: var(--exact-match); }',
      description: 'exact string match ignored',
    },
    {
      code: '.class { color: var(--pattern-anything); }',
      description: 'RegExp pattern match ignored',
    },
    {
      code: '.class { padding: var(--other, 10px); }',
      description: 'non-ignored with fallback',
    },
  ],

  reject: [
    {
      code: '.class { margin: var(--other); }',
      description: 'non-ignored property without fallback',
      message: messages.rejected('var(--other)'),
    },
    {
      code: '.class { margin: var(--exact-match-2); }',
      description: 'a plain string matches the whole var(), not a part',
      message: messages.rejected('var(--exact-match-2)'),
    },
  ],
});

/* Only a real `var()` with a known name counts, at any depth */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { color: var(--a, var(--b, red)); }',
      description: 'a nested var() with its own fallback',
    },
    {
      code: '.a { color: var(--a,); }',
      description: 'an empty fallback',
    },
    {
      code: '.a { content: "var(--a)"; }',
      description: 'var() inside a string',
    },
    {
      code: '.a { color: red /* var(--a) */; }',
      description: 'var() inside a comment in the value',
    },
    {
      code: '.a { --button-bg: var(--brand); }',
      description:
        'a custom property, which is invalid without --brand, so a fallback where it is used applies',
    },
    {
      code: '.a { --a: calc(var(--b) * 2); }',
      description: 'a custom property with a var() at any depth',
    },
    {
      code: '.a { color: somevar(--a); }',
      description: 'a function whose name ends in var',
    },
    {
      code: '.a { color: VAR(--a, red); }',
      description: 'uppercase var() with a fallback',
    },
  ],
  reject: [
    {
      code: '.a { color: var(--a, «var(--b)»); }',
      description: 'a nested var() without a fallback',
      message: messages.rejected('var(--b)'),
    },
    {
      code: '.a { width: calc(1px + «var(--a)»); }',
      description: 'var() inside another function',
      message: messages.rejected('var(--a)'),
    },
    {
      code: '.a { color: «VAR( /* a, b */ --a )»; }',
      description: 'uppercase, with whitespace and a comment',
      message: messages.rejected('var(--a)'),
    },
    {
      code: '.a { margin: «var(--a)» «var(--a)»; }',
      description: 'the same custom property twice',
      warnings: [
        { message: messages.rejected('var(--a)') },
        { message: messages.rejected('var(--a)') },
      ],
    },
    {
      code: '.a { color: «var(--größe)»; }',
      description: 'a non-ASCII name',
      message: messages.rejected('var(--größe)'),
    },
    {
      code: '.a { $color: «var(--a)»; }',
      description:
        'an SCSS variable, whose var() is copied where it is used, out of sight',
      message: messages.rejected('var(--a)'),
    },
    {
      code: '@keyframes fade { from { color: «var(--a)»; } }',
      description: 'a keyframe, whose value still applies',
      message: messages.rejected('var(--a)'),
    },
    {
      code: '.a { .b { @media (width > 1px) { color: var(--a); } } }',
      description: 'in nested rules',
      message: messages.rejected('var(--a)'),
    },
  ],
});

/* An ignored var() doesn't hide one in its fallback, or around it */
testRule({
  caseVariants: true,
  config: [true, { ignore: ['var(--a)'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { color: var(--b, VAR( --a )); }',
      description: 'an ignored var() in any form, as a fallback',
    },
  ],
  reject: [
    {
      code: '.a { margin: var(--a) var(--ab); }',
      description: 'beside an ignored var()',
      message: messages.rejected('var(--ab)'),
    },
  ],
});

/* What only a preprocessor can resolve is unknown, so it isn't reported */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { color: var(--#{$prefix}-color); }',
      description: 'a name with Sass interpolation',
    },
    {
      code: '.a { color: var(#{$name}); }',
      description: 'a Sass variable as the name',
    },
    {
      code: '.a { color: var(--@{name}); }',
      description: 'a name with Less interpolation',
    },
  ],
  reject: [
    {
      code: '.a { width: calc(#{$gap} + var(--a)); }',
      description: 'beside Sass interpolation',
      message: messages.rejected('var(--a)'),
    },
  ],
});

testStandardOptions({
  ignore: 'var(--primary-color)',
  reject: {
    code: '.class { color: var(--primary-color); }',
    message: messages.rejected('var(--primary-color)'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'color: var(--primary-color, blue)', selector: '.class' },
  reject: { body: 'color: var(--primary-color)', selector: '.class' },
  ruleName: name,
});
