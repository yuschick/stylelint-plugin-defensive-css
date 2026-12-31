import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { color: if(style(--x: 1): blue; else: red); }',
      description: 'an else',
    },
    {
      code: '.a { color: if(style(--x: 1): blue; else: red;); }',
      description: 'an else that ends with a semicolon',
    },
    {
      code: '.a { color: if(\n  media(print): black;\n  else: white;\n); }',
      description: 'an else on a line of its own',
    },
    {
      code: '.a { color: if(style(--x: 1): blue; /* or */ else : red); }',
      description: 'an else after a comment and before a space',
    },
    {
      code: '.a { color: if(else: red; style(--x: 1): blue); }',
      description: 'an else before the other conditions, which always matches',
    },
    {
      code: '.a { color: if(else: red); }',
      description: 'only an else',
    },
    {
      code: '.a { padding: 10px if(style(--x: 1): 5px; else:); }',
      description: 'an empty else, an explicit choice',
    },
    {
      code: '.a { --color: if(style(--x: 1): blue; else: initial); }',
      description: 'an else in a custom property',
    },
    {
      code: '.a { color: if(style(--x: 1): if(style(--y: 1): blue; else: red); else: red); }',
      description: 'an else in both of two nested if()',
    },
    {
      code: '.a { color: if(var(--condition): blue); }',
      description: 'a condition whose value is unknown',
    },
    { code: '.a { color: blue; }', description: 'a value without if()' },
    {
      code: '.a { width: --gif(style(--x: 1): 5px); }',
      description: 'a longer function name that ends with if',
    },
    {
      code: '.a { color: var(--if); }',
      description: 'a property named if',
    },
    {
      code: '.a { content: "if(style(--x: 1): blue)"; }',
      description: 'the pattern inside a string',
    },
    {
      code: '.a { background: url("if(style(--x: 1): blue)"); }',
      description: 'the pattern inside a URL',
    },
    {
      code: '.a { color: blue /* if(style(--x: 1): red) */; }',
      description: 'the pattern inside a comment',
    },
  ],

  reject: [
    {
      code: '.a { color: «if(style(--x: 1): blue)»; }',
      description: 'a style query',
      message: messages.rejected,
    },
    {
      code: '.a { color: «if(media(print): black;)»; }',
      description: 'a media query that ends with a semicolon',
      message: messages.rejected,
    },
    {
      code: '.a { color: «if(supports(color: lch(0% 0 0)): lch(75% 0 0))»; }',
      description: 'a feature query',
      message: messages.rejected,
    },
    {
      code: '.a { color: red; color: «if(style(--x: 1): blue)»; }',
      description: 'an earlier declaration, which does not replace it',
      message: messages.rejected,
    },
    {
      code: '.a { width: «if(media(width < 40em): 5px; media(width >= 40em): 9px)»; }',
      description: 'conditions that seem to cover every case',
      message: messages.rejected,
    },
    {
      code: '.a { color: «if(style(--x: else): blue)»; }',
      description: 'else as a value in a condition',
      message: messages.rejected,
    },
    {
      code: '.a { color: «if(style(--x: var(--y)): blue)»; }',
      description: 'var() inside a condition, which is never an else',
      message: messages.rejected,
    },
    {
      code: '.a { padding: 10px «if(style(--x: 1): 5px)»; }',
      description: 'part of a value',
      message: messages.rejected,
    },
    {
      code: '.a { width: calc(10px + «if(style(--x: 1): 5px)»); }',
      description: 'inside a calculation',
      message: messages.rejected,
    },
    {
      code: '.a { color: var(--y, «if(style(--x: 1): blue)»); }',
      description: 'inside a fallback',
      message: messages.rejected,
    },
    {
      code: '.a { color: if(style(--x: 1): «if(style(--y: 1): blue)»; else: red); }',
      description: 'inside an if() whose own else does not cover it',
      message: messages.rejected,
    },
    {
      code: '.a { color: «if(style(--x: 1): if(style(--y: 1): blue; else: red))»; }',
      description: 'around an if() whose else covers only itself',
      message: messages.rejected,
    },
    {
      code: '.a { margin: «if(style(--x: 1): 5px)» «if(style(--y: 1): 5px)»; }',
      description: 'each one in a value',
      warnings: [
        { message: messages.rejected },
        { message: messages.rejected },
      ],
    },
    {
      code: '.a { --color: «if(style(--x: 1): blue)»; }',
      description: 'a custom property',
      message: messages.rejected,
    },
    {
      code: '.a { color: /* base */ «if(style(--x: 1): blue)» !important; }',
      description: 'an !important value after a comment',
      message: messages.rejected,
    },
    {
      code: '@keyframes fade { to { color: «if(style(--x: 1): blue)»; } }',
      description: 'a keyframe',
      message: messages.rejected,
    },
    {
      code: '@media (width > 40em) { .a { color: «if(style(--x: 1): blue)»; } }',
      description: 'inside a condition',
      message: messages.rejected,
    },
  ],
});

/* Mixed case */
testRule({
  config: [true],
  ruleName: name,

  accept: [
    {
      code: '.a { color: If(style(--x: 1): blue; Else: red); }',
      description: 'an else in mixed case',
    },
  ],

  reject: [
    {
      code: '.a { Color: «If(Style(--x: 1): blue)»; }',
      description: 'an if() in mixed case',
      message: messages.rejected,
    },
  ],
});

/* Syntax only Sass can resolve */
testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: '.a { color: if($wide, blue, red); }',
      description: 'the older if() function',
    },
    {
      code: '.a { color: if(sass($wide): blue); }',
      description: 'a Sass condition, which leaves out the declaration',
    },
    {
      code: '.a { color: if((sass($wide) or sass($tall)): blue); }',
      description: 'Sass conditions in parentheses',
    },
    {
      code: '$color: if(style(--x: 1): blue);',
      description: 'a variable',
    },
    {
      code: '.a { color: if(#{$condition}: blue); }',
      description: 'interpolation',
    },
  ],

  reject: [
    {
      code: '.a { color: «if(style(--x: 1): $blue)»; }',
      description: 'a CSS condition with a variable as its value',
      message: messages.rejected,
    },
  ],
});

/* Syntax only Less can resolve */
testRule({
  config: [true],
  parsers: ['less'],
  ruleName: name,

  accept: [
    {
      code: '.a { color: if((@mode = dark), white, black); }',
      description: 'the if() function of Less',
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.a { color: if(style(--x: 1): blue); }',
    message: messages.rejected,
  },
  ruleName: name,
});

testNesting({
  accept: {
    body: 'color: if(style(--x: 1): blue; else: red)',
    selector: '.class',
  },
  reject: { body: 'color: if(style(--x: 1): blue)', selector: '.class' },
  ruleName: name,
});
