import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.heading { font: 1.2em "Fira Sans", sans-serif; }',
      description: 'font shorthand with size, font family, and system fallback',
    },
    {
      code: '.heading { font: 1.2em "Fira Sans",sans-serif; }',
      description:
        'font shorthand with size, font family, and system fallback with no space after comma',
    },
    {
      code: "@font-face { font-family: 'My Family'; }",
      description: 'font-face declaration should be ignored by the rule',
    },
    {
      code: "@FONT-FACE { font-family: 'My Family'; }",
      description: 'font-face is matched in any letter case',
    },
    {
      code: "@supports (font-tech: color-COLRv1) { @font-face { font-family: 'My Family'; } }",
      description: 'font-face inside a condition is ignored',
    },
    {
      code: '@font-palette-values --brand { font-family: Bixa; }',
      description: 'font-palette-values names the font its palette applies to',
    },
    {
      code: '.heading { font: 1.2em "Fira Sans" , sans-serif; }',
      description: 'font shorthand with extra spaces around comma',
    },
    {
      code: '.heading { font: 1.2em/2 "Fira Sans", sans-serif; }',
      description:
        'font shorthand with size, line height, font family, and system fallback',
    },
    {
      code: '.heading { font: italic bold 1.2em "Fira Sans", sans-serif; }',
      description:
        'font shorthand with style, weight, size, font family, and system fallback',
    },
    {
      code: '.heading { font: ultra-condensed small-caps 1.2em "Fira Sans", sans-serif; }',
      description:
        'font shorthand with style, variant, weight, size, font family, and system fallback',
    },
    {
      code: '.heading { font: ultra-condensed small-caps 1.2em Arial, sans-serif; }',
      description:
        'font shorthand with style, variant, weight, size, font family, and system fallback',
    },
    {
      code: '.heading { font: caption; }',
      description: 'font shorthand with a system font keyword',
    },
    {
      code: '.heading { font: status-bar; }',
      description: 'font shorthand with a CSS system font keyword',
    },
    {
      code: '.heading { font-family: "Fira Sans", sans-serif; }',
      description: 'font-family with custom font and system fallback',
    },
    {
      code: '.heading { font-family: Georgia, serif; }',
      description: 'font-family with web-safe font and system fallback',
    },
    {
      code: '.heading { font-family: "Times New Roman", Times, serif; }',
      description: 'font-family with multiple fonts and system fallback',
    },
    {
      code: '.heading { font: normal 1.2em monospace; }',
      description: 'font shorthand with style and system font keyword',
    },
    {
      code: '.heading { font-family: Verdana, Geneva, sans-serif; }',
      description:
        'font-family with multiple web-safe fonts and system fallback',
    },
    {
      code: '.heading { font: 1.2em/1.5 "Custom Font", cursive; }',
      description: 'font shorthand with line height and system fallback',
    },
    {
      code: '.heading { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; }',
      description: 'font-family with multiple fallbacks and system font',
    },
    {
      code: ".heading { font-family: 'Custom Font', serif; }",
      description: 'font-family with single quotes and system fallback',
    },
    {
      code: '.heading { font-family: `Custom Font`, monospace; }',
      description: 'font-family with backticks and system fallback',
    },
    {
      code: '.heading { font-family: "Font One", "Font Two", sans-serif; }',
      description: 'font-family with multiple quoted fonts and system fallback',
    },
    {
      code: '.heading { font: 1em/1rem "Segoe UI", sans-serif; }',
      description:
        'font shorthand with relative line height and system fallback',
    },
    {
      code: '.heading { font-family: "Custom Font", Sans-Serif; }',
      description: 'a generic family in any letter case',
    },
    {
      code: '.heading { font-family: Arial; }',
      description: 'font-family with web-safe font alone',
    },
    {
      code: '.heading { font-family: system-ui; }',
      description: 'font-family with standalone system-ui generic family',
    },
    {
      code: '.heading { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }',
      description:
        'font-family with real-world Apple font stack and system fallback',
    },
    {
      code: '.heading { font-family: "Custom Font", ui-sans-serif; }',
      description: 'font-family with newer ui-sans-serif generic as fallback',
    },
    {
      code: '.heading { font-family: "A", "B", "C", "D", serif; }',
      description:
        'font-family with long chain of custom fonts and system fallback',
    },
    {
      code: '.heading { font: menu; }',
      description: 'font shorthand with menu system font keyword',
    },
    {
      code: '.heading { font-family: "Custom Font", emoji; }',
      description: 'font-family with emoji generic family as fallback',
    },
    {
      code: '.heading { font-family: math; }',
      description: 'font-family with standalone math generic family',
    },
    {
      code: '.heading { font-family: inherit; }',
      description: 'font-family with CSS global keyword inherit',
    },
    {
      code: '.heading { font-family: initial; }',
      description: 'font-family with CSS global keyword initial',
    },
    {
      code: '.heading { font-family: unset; }',
      description: 'font-family with CSS global keyword unset',
    },
    {
      code: '.heading { font-family: revert; }',
      description: 'font-family with CSS global keyword revert',
    },
    {
      code: '.heading { font-family: revert-layer; }',
      description: 'font-family with CSS global keyword revert-layer',
    },
    {
      code: '.heading { font: inherit; }',
      description: 'font shorthand with CSS global keyword inherit',
    },
    {
      code: '.heading { font-family: var(--font-family); }',
      description: 'font-family composed entirely of a single var() reference',
    },
    {
      code: '.title { font: var(--font-m); }',
      description:
        'font shorthand composed entirely of a single var() reference',
    },
    {
      code: '.heading { font-family: var(--font-primary), var(--font-secondary); }',
      description: 'font-family composed entirely of multiple var() references',
    },
    {
      code: '.heading { font-family: var(--font-family, sans-serif); }',
      description: 'font-family var() reference with a nested fallback value',
    },
    {
      code: '.heading { font-family: "Custom Font", var(--fallback); }',
      description:
        'font-family with a custom font and a var() not composed entirely of var()',
    },
    {
      code: '.heading { font: 1.2em var(--font-family); }',
      description:
        'font shorthand with size and a var() not composed entirely of var()',
    },
    {
      code: '.heading { font-family: $font-stack; }',
      description: 'an SCSS variable, which may hold the fallback',
    },
    {
      code: '.heading { font-family: @font-stack; }',
      description: 'a Less variable, which may hold the fallback',
    },
  ],

  reject: [
    {
      code: '.heading() { font-family: «"Fira Sans"»; }',
      description:
        'a declaration in a Less mixin, which is output wherever the mixin is included',
      message: messages.rejected('"Fira Sans"'),
    },
    {
      code: '.heading { font: 1.2em «"Fira Sans"»; }',
      description: 'font shorthand without system font fallback',
      message: messages.rejected('1.2em "Fira Sans"'),
    },
    {
      code: '.heading { @media print { font-family: "Fira Sans"; } }',
      description: 'nested font-family inside a condition',
      message: messages.rejected('"Fira Sans"'),
    },
    {
      code: '@keyframes swap { to { font-family: "Fira Sans"; } }',
      description: 'font-family in a keyframe styles the animated element',
      message: messages.rejected('"Fira Sans"'),
    },
    {
      code: '.heading { @unknown { font-family: "Fira Sans"; } }',
      description: 'font-family inside an unknown at-rule is still checked',
      message: messages.rejected('"Fira Sans"'),
    },
    {
      code: '.heading { font-family: "Fira Sans"; }',
      description: 'font-family without system font fallback',
      message: messages.rejected('"Fira Sans"'),
    },
    {
      code: ".heading { font: 1.2em 'Custom Font'; }",
      description: 'font shorthand with single quotes and no fallback',
      message: messages.rejected("1.2em 'Custom Font'"),
    },
    {
      code: '.heading { font-family: "Font One", «"Font Two"»; }',
      description: 'font-family with multiple quoted fonts and no fallback',
      message: messages.rejected('"Font One", "Font Two"'),
    },
    {
      code: '.heading { font: italic 1.2em "Custom Font"; }',
      description: 'font shorthand with style and no fallback',
      message: messages.rejected('italic 1.2em "Custom Font"'),
    },
    {
      code: '.heading { font-family: "sans-serif"; }',
      description:
        'font-family with quoted system font name treated as custom family',
      message: messages.rejected('"sans-serif"'),
    },
    {
      code: '.heading { font-family: "Custom Font", «"serif"»; }',
      description: 'font-family with quoted generic name as fallback',
      message: messages.rejected('"Custom Font", "serif"'),
    },
    {
      code: '.heading { font: bold «"Custom Font"»; }',
      description: 'font shorthand with weight and no fallback',
      message: messages.rejected('bold "Custom Font"'),
    },
    {
      code: '.heading { font-family: "Custom Font", "Another Font", "Third Font"; }',
      description: 'font-family with three custom fonts and no fallback',
      message: messages.rejected('"Custom Font", "Another Font", "Third Font"'),
    },
  ],
});

/* Family names are read from the parsed value */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { font-family: Times New Roman; }',
      description: 'an unquoted web-safe name of several words',
    },
    {
      code: '.a { font-family: "Times New Roman"; }',
      description: 'a quoted web-safe name',
    },
    {
      code: '.a { font-family: "Custom", times new roman; }',
      description: 'a web-safe name in any letter case',
    },
    {
      code: '.a { font: 700 12px Foo, Arial; }',
      description: 'a numeric weight before the size',
    },
    {
      code: '.a { font: 12px/normal Foo, sans-serif; }',
      description: 'a keyword line height after the size',
    },
    {
      code: '.a { font: larger Foo, serif; }',
      description: 'a keyword size',
    },
    {
      code: '.a { font: clamp(1rem, 2vw, 2rem) Foo, serif; }',
      description: 'a size from a function',
    },
    {
      code: '.a { font-family: Foo, $fallback; }',
      description: 'a preprocessor variable may hold the fallback',
    },
    {
      code: '.a { font-family: Foo /* sans-serif */, serif; }',
      description: 'a comment between families',
    },
  ],

  reject: [
    {
      code: '.a { font-family: «Foo»; }',
      description: 'an unquoted custom family',
      message: messages.rejected('Foo'),
    },
    {
      code: '.a { font-family: «caption»; }',
      description:
        'caption is a system font only as a whole font value, and a family name here',
      message: messages.rejected('caption'),
    },
    {
      code: '.a { font: 700 12px «Foo»; }',
      description: 'a numeric weight is not the family',
      message: messages.rejected('700 12px Foo'),
    },
    {
      code: '.a { font: 12px/normal «Foo»; }',
      description: 'a keyword line height is not the family',
      message: messages.rejected('12px/normal Foo'),
    },
    {
      code: '.a { font-family: Foo, «Arial Narrow»; }',
      description: 'a longer name that starts with a web-safe one',
      message: messages.rejected('Foo, Arial Narrow'),
    },
    {
      code: '.a { font-family: Foo, «sans-serif-ish»; }',
      description: 'a longer identifier that starts with a generic family',
      message: messages.rejected('Foo, sans-serif-ish'),
    },
    {
      code: '.a { font-family: «Foo»; font: 12px «Bar»; }',
      description: 'both properties are reported in one run',
      warnings: [
        { message: messages.rejected('Foo') },
        { message: messages.rejected('12px Bar') },
      ],
    },
  ],
});

testRule({
  config: [
    true,
    { ignore: ['/^var\\(--ds-font-family/', 'Exact Font', '/^brand /i'] },
  ],
  ruleName: name,

  accept: [
    {
      code: '.heading { font-family: var(--ds-font-family-primary); }',
      description: 'font-family with CSS variable matching ignore pattern',
    },
    {
      code: '.heading { font-family: var(--ds-font-family-secondary); }',
      description: 'font-family with CSS variable matching ignore regex',
    },
    {
      code: '.heading { font-family: "Exact Font"; }',
      description: 'font-family with exact string match in ignore list',
    },
    {
      code: ".heading { font-family: 'Exact Font'; }",
      description: 'a single-quoted family name matches without its quotes',
    },
    {
      code: '.heading { font-family: "Brand Sans"; }',
      description: 'a family name matching a string written as a regex',
    },
    {
      code: '.heading { font: 1.2em var(--ds-font-family-custom); }',
      description: 'font shorthand with ignored CSS variable',
    },
  ],

  reject: [
    {
      code: '.heading { font-family: "Custom Font"; }',
      description:
        'font-family without system font fallback and not in ignore list',
      message: messages.rejected('"Custom Font"'),
    },
    {
      code: '.heading { font-family: "Exact Font Pro"; }',
      description: 'a plain string matches the whole family name, not a part',
      message: messages.rejected('"Exact Font Pro"'),
    },
    {
      code: '.heading { font: 1.2em "Fira Sans"; }',
      description:
        'font shorthand without system font fallback and not in ignore list',
      message: messages.rejected('1.2em "Fira Sans"'),
    },
  ],
});

testStandardOptions({
  ignore: 'Fira Sans',
  reject: {
    code: '.heading { font-family: "Fira Sans"; }',
    message: messages.rejected('"Fira Sans"'),
  },
  ruleName: name,
});

testNesting({
  accept: {
    body: 'font-family: "Fira Sans", sans-serif',
    selector: '.heading',
  },
  reject: { body: 'font-family: "Fira Sans"', selector: '.heading' },
  ruleName: name,
});
