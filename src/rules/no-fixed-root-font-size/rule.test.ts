import { messages, name } from './meta';

/* What counts as a fixed size */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: 'html { font-size: 100%; }',
      description: 'a percentage, which follows the size the reader chose',
    },
    {
      code: 'html { font-size: 62.5%; }',
      description: 'the 62.5% hack, which still grows with that size',
    },
    {
      code: 'html { font-size: 1.125rem; }',
      description: '`rem` on the root, which counts from the initial size',
    },
    {
      code: 'html { font-size: 1em; }',
      description: '`em` on the root, which counts from the initial size',
    },
    {
      code: 'html { font-size: medium; }',
      description:
        'a size keyword, which is based on the size the reader chose',
    },
    {
      code: 'html { font-size: inherit; }',
      description: 'a global keyword',
    },
    {
      code: 'html { font-size: 0; }',
      description: 'zero without a unit',
    },
    {
      code: 'html { font-size: 0px; }',
      description: 'zero with a unit',
    },
    {
      code: 'html { font-size: 1vw; }',
      description: 'only a viewport unit, which is not a fixed length',
    },
    {
      code: 'html { font-size: calc(0px + 1vw); }',
      description: 'zero beside a viewport unit, which adds nothing fixed',
    },
    {
      code: 'html { font-size: calc(100% + 2px); }',
      description: 'a fixed length added to a percentage',
    },
    {
      code: 'html { font-size: clamp(14px, 0.5rem + 1vw, 20px); }',
      description: 'a clamp() with something relative in it',
    },
    {
      code: 'html { font-size: max(16px, 100%); }',
      description: 'a fixed minimum that still lets the text grow',
    },
    {
      code: 'html { font-size: var(--size); }',
      description: 'a var() whose value is unknown',
    },
    {
      code: 'html { font-size: var(--size, 16px); }',
      description: 'a var() with a fixed fallback, which may not be used',
    },
    {
      code: 'html { font-size: calc(var(--size) + 2px); }',
      description: 'a var() in a calculation, which may be relative',
    },
    {
      code: 'html { font-size: calc(env(--size, 1px) * 16px); }',
      description: 'an env() in a calculation, which is unknown',
    },
    {
      code: 'html { font-size: fluid(16px, 20px); }',
      description: 'a function the plugin does not know',
    },
    {
      code: 'html { font: 100%/1.5 serif; }',
      description: 'a percentage in the shorthand',
    },
    {
      code: 'html { font: 100%/24px serif; }',
      description: 'a fixed line height in the shorthand, not a font size',
    },
    {
      code: 'html { font: var(--size)/24px serif; }',
      description: 'a fixed line height after an unknown font size',
    },
    {
      code: 'html { font: oblique 10deg 100% serif; }',
      description: 'an angle in the shorthand',
    },
    {
      code: 'html { font: 100% "16px"; }',
      description: 'a font family that looks like a size',
    },
    {
      code: 'html { font: inherit; }',
      description: 'a keyword for the whole shorthand',
    },
    {
      code: 'html { line-height: 24px; }',
      description: 'another property',
    },
    {
      code: 'html { --font-size: 16px; }',
      description: 'a custom property with a similar name',
    },
    {
      code: 'html { /* font-size: 16px; */ }',
      description: 'the declaration inside a comment',
    },
    {
      code: 'html { font-size: 100% /* 16px */; }',
      description: 'a fixed length inside a comment',
    },
  ],

  reject: [
    {
      code: 'html { font-size: «16px»; }',
      description: 'a size in pixels',
      message: messages.rejected('16px'),
    },
    {
      code: 'html { font-size: «10px»; }',
      description: 'the pixel form of the 62.5% hack',
      message: messages.rejected('10px'),
    },
    {
      code: 'html { font-size: «12pt»; }',
      description: 'points, another absolute unit',
      message: messages.rejected('12pt'),
    },
    {
      code: 'html { font-size: «1pc»; }',
      description: 'picas',
      message: messages.rejected('1pc'),
    },
    {
      code: 'html { font-size: «0.4cm»; }',
      description: 'centimeters',
      message: messages.rejected('0.4cm'),
    },
    {
      code: 'html { font-size: «4mm»; }',
      description: 'millimeters',
      message: messages.rejected('4mm'),
    },
    {
      code: 'html { font-size: «16Q»; }',
      description: 'quarter-millimeters',
      message: messages.rejected('16Q'),
    },
    {
      code: 'html { font-size: «0.2in»; }',
      description: 'inches',
      message: messages.rejected('0.2in'),
    },
    {
      code: 'html { font-size: «16px» !important; }',
      description: 'an !important size, reported without the flag',
      message: messages.rejected('16px'),
    },
    {
      code: 'html { font-size: /* base */ «16px»; }',
      description: 'a size beside a comment',
      message: messages.rejected('16px'),
    },
    {
      code: 'html { font-size: «calc(10px + 6px)»; }',
      description: 'a calculation of fixed lengths only',
      message: messages.rejected('calc(10px + 6px)'),
    },
    {
      code: 'html { font-size: «calc((10px + 6px) * 1.25)»; }',
      description: 'a calculation with parentheses and a plain number',
      message: messages.rejected('calc((10px + 6px) * 1.25)'),
    },
    {
      code: 'html { font-size: «clamp(14px, 1vw, 18px)»; }',
      description: 'a clamp() that follows only the screen',
      message: messages.rejected('clamp(14px, 1vw, 18px)'),
    },
    {
      code: 'html { font-size: «calc(12px + 0.5vw)»; }',
      description: 'a fixed length added to a viewport unit',
      message: messages.rejected('calc(12px + 0.5vw)'),
    },
    {
      code: 'html { font-size: «max(16px, min(2dvi, 24px))»; }',
      description: 'nested functions with a dynamic viewport unit',
      message: messages.rejected('max(16px, min(2dvi, 24px))'),
    },
    {
      code: 'html { font: «16px»/1.5 serif; }',
      description: 'the size in the shorthand',
      message: messages.rejected('16px'),
    },
    {
      code: 'html { font: italic 700 «16px» "Fira Sans", serif; }',
      description: 'the size in the shorthand, without a line height',
      message: messages.rejected('16px'),
    },
    {
      code: 'html { font: «clamp(14px, 1vw, 18px)» / 24px serif; }',
      description: 'a function in the shorthand, without its line height',
      message: messages.rejected('clamp(14px, 1vw, 18px)'),
    },
    {
      code: 'html { font-size: 100%; font-size: «16px»; }',
      description: 'a second size, judged on its own',
      message: messages.rejected('16px'),
    },
  ],
});

/* What counts as the root */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: 'body { font-size: 16px; }',
      description: 'the body, which `rem` does not follow',
    },
    {
      code: '.card { font-size: 16px; }',
      description: 'any other element',
    },
    {
      code: '* { font-size: 16px; }',
      description: 'the universal selector, which does not name the root',
    },
    {
      code: ':host { font-size: 16px; }',
      description: 'the host of a shadow tree, which is not the root',
    },
    {
      code: '.html, #html, [html] { font-size: 16px; }',
      description: 'names that only look like the element',
    },
    {
      code: 'html .card { font-size: 16px; }',
      description: 'an element inside the root',
    },
    {
      code: ':root > body { font-size: 16px; }',
      description: 'a child of the root',
    },
    {
      code: '.card html { font-size: 16px; }',
      description:
        'a selector that matches nothing, since the root has no parent',
    },
    {
      code: ':not(html) { font-size: 16px; }',
      description: 'everything but the root',
    },
    {
      code: 'body:has(:root) { font-size: 16px; }',
      description: 'the root in another function',
    },
    {
      code: 'html::before { font-size: 16px; }',
      description: 'a pseudo-element of the root',
    },
    {
      code: ':root:before { font-size: 16px; }',
      description: 'a legacy pseudo-element of the root',
    },
    {
      code: ':is(html .card, .page) { font-size: 16px; }',
      description: 'an element inside the root, in :is()',
    },
    {
      code: 'html { .card { font-size: 16px; } }',
      description: 'an element nested in the root',
    },
    {
      code: '.card { html & { font-size: 16px; } }',
      description: 'an element nested with the root as its ancestor',
    },
    {
      code: '@scope (.card) { html { font-size: 16px; } }',
      description: 'a scope, which the root is never inside',
    },
    {
      code: '@keyframes grow { from { font-size: 16px; } }',
      description: 'a keyframe, which has no element of its own',
    },
    {
      code: '@font-face { font-size: 16px; }',
      description: 'an at-rule with descriptors',
    },
    {
      code: '@page { font-size: 16px; }',
      description: 'a printed page',
    },
  ],

  reject: [
    {
      code: ':root { font-size: «16px»; }',
      description: 'the :root pseudo-class',
      message: messages.rejected('16px'),
    },
    {
      code: 'HTML { font-size: «16px»; }',
      description: 'the element in uppercase',
      message: messages.rejected('16px'),
    },
    {
      code: ':ROOT { font-size: «16px»; }',
      description: 'the pseudo-class in uppercase',
      message: messages.rejected('16px'),
    },
    {
      code: 'html.dark { font-size: «16px»; }',
      description: 'the root with a class',
      message: messages.rejected('16px'),
    },
    {
      code: ':root[data-size="large"] { font-size: «20px»; }',
      description: 'the root with an attribute',
      message: messages.rejected('20px'),
    },
    {
      code: '.dark:root { font-size: «16px»; }',
      description: 'the root after a class',
      message: messages.rejected('16px'),
    },
    {
      code: 'html:lang(ja) { font-size: «14px»; }',
      description: 'the root in one language',
      message: messages.rejected('14px'),
    },
    {
      code: 'html:not(.dark) { font-size: «16px»; }',
      description: 'the root without a class',
      message: messages.rejected('16px'),
    },
    {
      code: ':where(html) { font-size: «16px»; }',
      description: 'the root in :where()',
      message: messages.rejected('16px'),
    },
    {
      code: ':is(body, html.dark) { font-size: «16px»; }',
      description: 'the root in one branch of :is()',
      message: messages.rejected('16px'),
    },
    {
      code: 'html, body { font-size: «16px»; }',
      description: 'the root in a list, reported once',
      message: messages.rejected('16px'),
    },
    {
      code: 'html, :root { font-size: «16px»; }',
      description: 'the root twice in a list, reported once',
      message: messages.rejected('16px'),
    },
    {
      code: '/* base */ html /* root */ { font-size: «16px»; }',
      description: 'the root beside a comment',
      message: messages.rejected('16px'),
    },
    {
      code: 'html { &.dark { font-size: «16px»; } }',
      description: 'the root with a nested class',
      message: messages.rejected('16px'),
    },
    {
      code: 'html { & { font-size: «16px»; } }',
      description: 'the root as `&`',
      message: messages.rejected('16px'),
    },
    {
      code: '.dark { :root& { font-size: «16px»; } }',
      description: 'the root joined to a parent',
      message: messages.rejected('16px'),
    },
    {
      code: '.page { font-size: 16px; } html { font-size: «16px»; }',
      description: 'only the root is reported',
      message: messages.rejected('16px'),
    },
  ],
});

/* Where the size applies */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '@media print { html { font-size: 12pt; } }',
      description: 'a printed page, whose size is physical',
    },
    {
      code: 'html { @media print { font-size: 12pt; } }',
      description: 'print styles nested in the root',
    },
    {
      code: '@media PRINT { html { font-size: 12pt; } }',
      description: 'print in uppercase',
    },
    {
      code: '@media only print and (min-width: 40em) { html { font-size: 12pt; } }',
      description: 'print with another condition',
    },
    {
      code: '@media print { @supports (display: grid) { html { font-size: 12pt; } } }',
      description: 'print around another at-rule',
    },
    {
      code: '@media (--print) { html { font-size: 12pt; } }',
      description: 'a custom media query, which may be for print',
    },
  ],

  reject: [
    {
      code: '@media screen { html { font-size: «16px»; } }',
      description: 'screen styles',
      message: messages.rejected('16px'),
    },
    {
      code: '@media screen, print { html { font-size: «16px»; } }',
      description: 'styles for both the screen and print',
      message: messages.rejected('16px'),
    },
    {
      code: '@media not print { html { font-size: «16px»; } }',
      description: 'styles for everything but print',
      message: messages.rejected('16px'),
    },
    {
      code: '@media (min-width: 40em) { html { font-size: «18px»; } }',
      description: 'a breakpoint',
      message: messages.rejected('18px'),
    },
    {
      code: 'html { @media (min-width: 40em) { font-size: «18px»; } }',
      description: 'a breakpoint nested in the root',
      message: messages.rejected('18px'),
    },
    {
      code: '@layer base { html { font-size: «16px»; } }',
      description: 'a cascade layer',
      message: messages.rejected('16px'),
    },
    {
      code: '@supports (display: grid) { html { font-size: «16px»; } }',
      description: 'a feature query',
      message: messages.rejected('16px'),
    },
  ],
});

/* Every problem is reported in one run */
testRule({
  config: [true],
  ruleName: name,

  reject: [
    {
      code: 'html { font-size: «16px»; font: «1pc» serif; @media (width > 40em) { font-size: «18px»; } }',
      description: 'each fixed size',
      warnings: [
        { message: messages.rejected('16px') },
        { message: messages.rejected('1pc') },
        { message: messages.rejected('18px') },
      ],
    },
  ],
});

/* Syntax only a preprocessor can resolve */
testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: 'html { font-size: $size; }',
      description: 'a variable',
    },
    {
      code: 'html { font-size: 16px * $scale; }',
      description: 'arithmetic with a variable',
    },
    {
      code: 'html { font-size: 16px / 16px * 100%; }',
      description: 'arithmetic that gives a percentage',
    },
    {
      code: 'html { font: 16px * $scale serif; }',
      description: 'arithmetic in the shorthand',
    },
    {
      code: 'html { font-size: calc(#{$size} + 1px); }',
      description: 'interpolation in a calculation',
    },
    {
      code: 'html { font-size: math.div(16px, 2); }',
      description: 'a module function',
    },
    {
      code: 'html { @include print { font-size: 12pt; } }',
      description: 'a mixin, which may be for print',
    },
    {
      code: '@include print { html { font-size: 12pt; } }',
      description: 'a mixin around the root',
    },
    {
      code: '@media $query { html { font-size: 12pt; } }',
      description: 'a query in a variable, which may be for print',
    },
    {
      code: 'html { &-wide { font-size: 16px; } }',
      description: 'a suffix, which names another element',
    },
  ],

  reject: [
    {
      code: 'html { font: «16px» $family; }',
      description: 'a variable after the size in the shorthand',
      message: messages.rejected('16px'),
    },
  ],
});

testRule({
  config: [true],
  parsers: ['less'],
  ruleName: name,

  accept: [
    {
      code: 'html { font-size: @size; }',
      description: 'a variable',
    },
    {
      code: 'html { font-size: (16px * @scale); }',
      description: 'arithmetic with a variable',
    },
    {
      code: 'html { font-size: ~"16px"; }',
      description: 'an escaped value',
    },
    {
      code: '.root() { font-size: 16px; }',
      description: 'a mixin, which styles whatever calls it',
    },
    {
      code: 'html when (@mode = fixed) { font-size: 16px; }',
      description: 'a guard, which may be false',
    },
  ],
});

testStandardOptions({
  reject: {
    code: 'html { font-size: 16px; }',
    message: messages.rejected('16px'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'font-size: 100%', selector: ':root' },
  reject: { body: 'font-size: 16px', selector: ':root' },
  ruleName: name,
});
