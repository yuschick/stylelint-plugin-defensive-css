import { messages, name } from './meta';

/* A property that refers to itself */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,
  accept: [
    {
      code: '.a { --size: var(--base-size); }',
      description: 'another property',
    },
    {
      code: '.a { --size: var(--size-large, 1rem); }',
      description: 'a longer name that starts the same',
    },
    {
      code: '.a { --size: var(--Size); }',
      description: 'a name in another letter case, which is another property',
    },
    {
      code: '.a { width: var(--size); }',
      description: 'a property that is not custom',
    },
    {
      code: '.a { --size: inherit(--size); }',
      description: 'inherit(), which reads the parent',
    },
    { code: '.a { --size: inherit; }', description: 'a keyword' },
    {
      code: '.a { --size: "var(--size)"; }',
      description: 'the reference inside a string',
    },
    {
      code: '.a { --size: 1rem /* var(--size) */; }',
      description: 'the reference inside a comment',
    },
    {
      code: '.a { --size: url(var(--size)); }',
      description: 'the reference inside a URL',
    },
    {
      code: '.a { --size: my-var(--size); }',
      description: 'a function whose name only ends in var',
    },
    {
      code: '.a { --size: if(style(--size: 1rem): 2rem; else: 3rem); }',
      description: 'a style query, which the specification makes false instead',
    },
    { code: '.a { --size: var(); }', description: 'a var() without a name' },
    {
      code: '.a { --size: 1rem; .b { --large: calc(var(--size) * 2); } }',
      description: 'a finished value from a parent',
    },
    {
      code: '@function --double(--size) { --size: var(--size); }',
      description: 'a custom function, whose names are its own',
    },
    {
      code: '@theme { --font-sans: var(--font-sans); }',
      description: 'a Tailwind theme, which is not CSS a browser reads',
    },
    {
      code: '@theme inline { --font-sans: var(--font-sans, serif); }',
      description: 'a Tailwind inline theme',
    },
    {
      code: '@property --size { initial-value: var(--size); }',
      description:
        'a registration, whose descriptors are not custom properties',
    },
  ],

  reject: [
    {
      code: '.a { --size: «var(--size)»; }',
      description: 'a reference to itself',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: «var(--size, 1rem)»; }',
      description: 'a fallback, which is lost too',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: «var( --size , 1rem )»; }',
      description: 'whitespace around the name',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: «VAR(--size, 1rem)»; }',
      description: 'var() in uppercase',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: /* base */ «var(/* own */ --size)»; }',
      description: 'comments around the name',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: calc(«var(--size)» * 2); }',
      description: 'a reference in a calculation',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: calc(«var(--size)» + var(--size)); }',
      description: 'two references, reported once',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --shadow: 0 0 1px red, «var(--shadow)»; }',
      description: 'a value added to a list',
      message: messages.rejected('--shadow → --shadow'),
    },
    {
      code: '.a { --size: var(--other, «var(--size)»); }',
      description: 'a reference in a fallback, which is unused or cyclic',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: var(--other, calc(«var(--size)» * 2)); }',
      description: 'a reference deeper in a fallback',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: if(media(width > 40em): 1rem; else: «var(--size)»); }',
      description: 'a branch of if()',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: «var(--size)» !important; }',
      description: 'an !important value',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: «var(--size)»; --size: 1rem; }',
      description: 'a declaration that a later one replaces',
      message: messages.rejected('--size → --size'),
    },
    {
      code: ':root { --size: «var(--size, 1rem)»; }',
      description: 'the root',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { @media (width > 40em) { --size: «var(--size)»; } }',
      description: 'a nested condition',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '@supports (color: red) { .a { --size: «var(--size)»; } }',
      description: 'a condition around the rule',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { &:hover { --size: «var(--size)»; } }',
      description: 'a nested state',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: 1rem; &:hover { --size: calc(«var(--size)» * 2); } }',
      description: 'a state that means to change the value of its own element',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: 1rem; .b { --size: calc(«var(--size)» * 2); } }',
      description: 'a child that means to change the value of its parent',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '@keyframes grow { to { --size: «var(--size)»; } }',
      description: 'a keyframe',
      message: messages.rejected('--size → --size'),
    },
    {
      code: '.a { --size: «var(--size)»; --gap: «var(--gap)»; }',
      description: 'each property',
      warnings: [
        { message: messages.rejected('--size → --size') },
        { message: messages.rejected('--gap → --gap') },
      ],
    },
  ],
});

/* A loop through several properties of one element */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,
  accept: [
    {
      code: '.a { --one: var(--two); --two: 1px; }',
      description: 'references that end',
    },
    {
      code: '.a { --one: var(--three); --two: var(--three); --three: 1px; }',
      description: 'two references to one property',
    },
    {
      code: '.a { --one: var(--two); } .b { --two: var(--one); }',
      description: 'two elements',
    },
    {
      code: ':root { --one: var(--two); } .a { --two: var(--one); }',
      description: 'a finished value from the root',
    },
    {
      code: '.a { --one: var(--two); .b { --two: var(--one); } }',
      description: 'a nested element',
    },
    {
      code: '.a { --one: var(--two); &::before { --two: var(--one); } }',
      description: 'a pseudo-element, which is a different element',
    },
    {
      code: '.a { --one: var(--two); --two: var(--one); --two: 1px; }',
      description: 'a later value that ends the loop',
    },
    {
      code: '.a { --one: var(--two); --two: 1px !important; --two: var(--one); }',
      description: 'an !important value that ends the loop',
    },
    {
      code: '.a { --one: var(--two); @layer base { --two: var(--one); } --two: 1px; }',
      description: 'a value outside the layer that ends the loop',
    },
    {
      code: '.a { --one: var(--two); --two: 1px; @layer base { --two: var(--one); } }',
      description: 'an unlayered value, which wins over a later layered one',
    },
    {
      code: '.a { --one: var(--two); --two: var(--one); &:hover { --two: 1px; } --two: 2px; }',
      description: 'a value in a state and one that ends the loop',
    },
    {
      code: '.a { @media (width > 40em) { --one: var(--two); } @media (width < 40em) { --two: var(--one); } }',
      description: 'conditions that may never apply together',
    },
    {
      code: '.a { --one: var(--two); --two: var(--one); @media screen { --two: 1px; } @media print { --two: 2px; } }',
      description: 'conditions that may cover every case together',
    },
    {
      code: '.a { --left: var(--l, var(--right)); --right: var(--r, var(--left)); }',
      description: 'defaults for each other, which work once either is set',
    },
    {
      code: '@keyframes grow { from { --one: var(--two); } to { --two: var(--one); } }',
      description: 'two keyframes',
    },
  ],

  reject: [
    {
      code: '.a { --one: var(--two); --two: «var(--one)»; }',
      description: 'two properties',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two, 1px); --two: «var(--one, 2px)»; }',
      description: 'fallbacks, which are lost too',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); --two: var(--three); --three: «var(--one)»; }',
      description: 'three properties',
      message: messages.rejected('--three → --one → --two → --three'),
    },
    {
      code: '.a { --one: var(--two); --two: calc(«var(--one)» + var(--one)); }',
      description: 'two references to the same property, reported once',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--x, var(--two)); --two: «var(--one)»; }',
      description: 'one fallback, which is unused or cyclic',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--x, var(--two)); --two: calc(var(--y, var(--one)) + «var(--one)»); }',
      description: 'a reference in a fallback and one that is always used',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); --two: 1px; --two: «var(--one)»; }',
      description: 'a later value that starts the loop',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); --two: «var(--one)» !important; --two: 1px; }',
      description: 'an !important value that keeps the loop',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); & { --two: «var(--one)»; } }',
      description: 'a nested `&`, which is the same element',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); --two: 1px; &:hover { --two: «var(--one)»; } }',
      description: 'a state that starts the loop',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); --two: «var(--one)»; &:hover { color: red; } }',
      description: 'a state that adds nothing, reported once',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); --two: «var(--one)»; &:hover { --two: 1px; } }',
      description: 'a state that ends the loop, only for itself',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { @media (width > 40em) { --one: var(--two); --two: «var(--one)»; } }',
      description: 'one condition for both',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); @media (width > 40em) { --two: «var(--one)»; } }',
      description: 'a condition on one of them',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two); --two: «var(--one)»; @media (width > 40em) { --two: 1px; } }',
      description: 'a loop that ends only under a condition',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { @layer base { --one: var(--two); --two: «var(--one)»; } }',
      description: 'one layer for both',
      message: messages.rejected('--two → --one → --two'),
    },
    {
      code: '.a { --one: var(--two) var(--three); --two: «var(--one)»; --three: «var(--one)»; }',
      description: 'two loops that share a property',
      warnings: [
        { message: messages.rejected('--two → --one → --two') },
        { message: messages.rejected('--three → --one → --three') },
      ],
    },
    {
      code: '.a { --one: «var(--one)» var(--two); --two: «var(--one)»; }',
      description: 'a property that refers to itself and is in a loop',
      warnings: [
        { message: messages.rejected('--one → --one') },
        { message: messages.rejected('--two → --one → --two') },
      ],
    },
    {
      code: '.a { --one: var(--one-a); --one-a: 1px; --two: var(--three); --three: «var(--two)»; }',
      description: 'a loop beside references that end',
      message: messages.rejected('--three → --two → --three'),
    },
  ],
});

/* Syntax only a preprocessor can resolve */
testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,
  accept: [
    { code: '.a { --size: $size; }', description: 'a variable' },
    {
      code: '.a { --one: var(--two); --two: var(--one); @include reset; }',
      description: 'a mixin, which may end the loop',
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.a { --size: var(--size, 1rem); }',
    message: messages.rejected('--size → --size'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: '--one: var(--two); --two: 1px', selector: '.class' },
  reject: { body: '--one: var(--two); --two: var(--one)', selector: '.class' },
  ruleName: name,
});
