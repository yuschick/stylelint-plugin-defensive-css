import { messages, name } from './meta';

/* A unit after a function */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,
  accept: [
    {
      code: '.a { background: linear-gradient(var(--n) in oklab, red, blue); }',
      description: '`in`, a keyword in a gradient',
    },
    {
      code: '.a { background: linear-gradient(var(--n)in oklab, red, blue); }',
      description: '`in` in a minified gradient',
    },
    {
      code: '.a { rotate: var(--n) x; }',
      description: '`x`, an axis',
    },
    {
      code: '.a { text-box: var(--n) cap alphabetic; }',
      description: '`cap`, an edge of the text',
    },
    {
      code: '.a { text-box: var(--n) ex alphabetic; }',
      description: '`ex`, an edge of the text',
    },
    {
      code: '.a { width: calc(var(--n) * 1px); }',
      description: 'a unit given by multiplying',
    },
    { code: '.a { width: var(--n); }', description: 'a var() on its own' },
    {
      code: '.a { width: calc(var(--n) + 10px); }',
      description: 'a unit on a number of its own',
    },
    {
      code: '.a { width: var(--n, 10px); }',
      description: 'a fallback with a unit',
    },
    {
      code: '.a { width: var(--px); }',
      description: 'a property named after a unit',
    },
    {
      code: '.a { border: var(--n)solid red; }',
      description: 'a keyword straight after var(), which is valid',
    },
    {
      code: '.a { border: var(--n)px-solid red; }',
      description: 'a longer name that starts with a unit',
    },
    { code: '.a { margin: var(--n) 10px; }', description: 'a separate length' },
    {
      code: '.a { margin: var(--e)10px; }',
      description: 'a length straight after var(), which may be empty',
    },
    {
      code: '.a { width: var(--n)var(--unit); }',
      description: 'two properties, whose values are unknown',
    },
    {
      code: '.a { width: calc(1 + 2)px; }',
      description: 'a calculation of plain numbers, which Stylelint reports',
    },
    {
      code: '.a { width: attr(data-n)px; }',
      description: 'attr(), which Stylelint reports',
    },
    {
      code: '.a { width: 10var(--unit); }',
      description: 'a number before var(), which Stylelint reports',
    },
    {
      code: '.a { width: double(var(--n))px; }',
      description: 'a function the plugin does not know',
    },
    {
      code: '.a { background: rgb(var(--n))x; }',
      description: 'a function that gives no number',
    },
    {
      code: '.a { content: "var(--n)px"; }',
      description: 'the pattern inside a string',
    },
    {
      code: '.a { background: url(var(--n)px); }',
      description: 'the pattern inside a URL',
    },
    {
      code: '.a { /* width: var(--n)px; */ }',
      description: 'the pattern inside a comment',
    },
  ],

  reject: [
    {
      code: '.a { width: «var(--n) px»; }',
      description: 'a unit after a space, as Prettier writes it',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { width: «var(--n) %»; }',
      description: 'a percent sign after a space',
      message: messages.rejected('%', 'var(--n)'),
    },
    {
      code: '.a { width: «var(--n)/**/px»; }',
      description: 'a unit after a comment',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { width: «var(--n)px»; }',
      description: 'a unit straight after var()',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { width: «var(--n)%»; }',
      description: 'a percent sign straight after var()',
      message: messages.rejected('%', 'var(--n)'),
    },
    {
      code: '.a { width: «pow(var(--n), 2)px»; }',
      description: 'a unit after a math function other than calc()',
      message: messages.rejected('px', 'pow(var(--n), 2)'),
    },
    {
      code: '.a { width: «VAR(--n)PX»; }',
      description: 'var() and the unit in uppercase',
      message: messages.rejected('PX', 'VAR(--n)'),
    },
    {
      code: '.a { width: «var(--n, 10)px»; }',
      description: 'a var() with a fallback',
      message: messages.rejected('px', 'var(--n, 10)'),
    },
    {
      code: '.a { width: «var( --n )px»; }',
      description: 'whitespace inside var()',
      message: messages.rejected('px', 'var( --n )'),
    },
    {
      code: '.a { width: «var(--n)px» !important; }',
      description: 'an !important value',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { width: /* base */ «var(--n)px»; }',
      description: 'a value after a comment',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { width: «env(--n, 10)px»; }',
      description: 'env()',
      message: messages.rejected('px', 'env(--n, 10)'),
    },
    {
      code: '.a { width: «calc(var(--n) * 2)px»; }',
      description: 'a calculation with var()',
      message: messages.rejected('px', 'calc(var(--n) * 2)'),
    },
    {
      code: '.a { width: «max(1, min(var(--n), 5))rem»; }',
      description: 'nested math functions with var()',
      message: messages.rejected('rem', 'max(1, min(var(--n), 5))'),
    },
    {
      code: '.a { width: calc(«var(--n)px» + 5px); }',
      description: 'inside a calculation',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { width: calc((«var(--n)px») * 2); }',
      description: 'inside parentheses',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { width: var(--m, «var(--n)px»); }',
      description: 'inside a fallback',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { transform: translate(«var(--n)px», «var(--m)%»); }',
      description: 'each one in a value',
      warnings: [
        { message: messages.rejected('px', 'var(--n)') },
        { message: messages.rejected('%', 'var(--m)') },
      ],
    },
    {
      code: '.a { margin: «var(--n)px» «var(--n)px»; }',
      description: 'the same one twice',
      warnings: [
        { message: messages.rejected('px', 'var(--n)') },
        { message: messages.rejected('px', 'var(--n)') },
      ],
    },
    {
      code: '.a { font: «var(--n)px»/1.5 serif; }',
      description: 'a shorthand',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { rotate: «var(--n)deg»; }',
      description: 'an angle',
      message: messages.rejected('deg', 'var(--n)'),
    },
    {
      code: '.a { --width: «var(--n)px»; }',
      description: 'a custom property',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '@keyframes grow { to { width: «var(--n)px»; } }',
      description: 'a keyframe',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '@media (width > 40em) { .a { width: «var(--n)px»; } }',
      description: 'inside a condition',
      message: messages.rejected('px', 'var(--n)'),
    },
  ],
});

/* Every unit that isn't also a keyword */
testRule({
  config: [true],
  ruleName: name,

  reject: [
    {
      code: '.a { --value: «var(--n)ch»; }',
      description: 'the unit `ch`',
      message: messages.rejected('ch', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)cm»; }',
      description: 'the unit `cm`',
      message: messages.rejected('cm', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)cqb»; }',
      description: 'the unit `cqb`',
      message: messages.rejected('cqb', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)cqh»; }',
      description: 'the unit `cqh`',
      message: messages.rejected('cqh', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)cqi»; }',
      description: 'the unit `cqi`',
      message: messages.rejected('cqi', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)cqmax»; }',
      description: 'the unit `cqmax`',
      message: messages.rejected('cqmax', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)cqmin»; }',
      description: 'the unit `cqmin`',
      message: messages.rejected('cqmin', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)cqw»; }',
      description: 'the unit `cqw`',
      message: messages.rejected('cqw', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)deg»; }',
      description: 'the unit `deg`',
      message: messages.rejected('deg', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)dpcm»; }',
      description: 'the unit `dpcm`',
      message: messages.rejected('dpcm', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)dpi»; }',
      description: 'the unit `dpi`',
      message: messages.rejected('dpi', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)dppx»; }',
      description: 'the unit `dppx`',
      message: messages.rejected('dppx', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)dvh»; }',
      description: 'the unit `dvh`',
      message: messages.rejected('dvh', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)em»; }',
      description: 'the unit `em`',
      message: messages.rejected('em', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)fr»; }',
      description: 'the unit `fr`',
      message: messages.rejected('fr', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)grad»; }',
      description: 'the unit `grad`',
      message: messages.rejected('grad', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)ic»; }',
      description: 'the unit `ic`',
      message: messages.rejected('ic', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)lh»; }',
      description: 'the unit `lh`',
      message: messages.rejected('lh', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)mm»; }',
      description: 'the unit `mm`',
      message: messages.rejected('mm', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)ms»; }',
      description: 'the unit `ms`',
      message: messages.rejected('ms', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)pc»; }',
      description: 'the unit `pc`',
      message: messages.rejected('pc', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)pt»; }',
      description: 'the unit `pt`',
      message: messages.rejected('pt', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)px»; }',
      description: 'the unit `px`',
      message: messages.rejected('px', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)rad»; }',
      description: 'the unit `rad`',
      message: messages.rejected('rad', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)rcap»; }',
      description: 'the unit `rcap`',
      message: messages.rejected('rcap', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)rch»; }',
      description: 'the unit `rch`',
      message: messages.rejected('rch', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)rem»; }',
      description: 'the unit `rem`',
      message: messages.rejected('rem', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)rex»; }',
      description: 'the unit `rex`',
      message: messages.rejected('rex', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)ric»; }',
      description: 'the unit `ric`',
      message: messages.rejected('ric', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)rlh»; }',
      description: 'the unit `rlh`',
      message: messages.rejected('rlh', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)s»; }',
      description: 'the unit `s`',
      message: messages.rejected('s', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)svmin»; }',
      description: 'the unit `svmin`',
      message: messages.rejected('svmin', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)turn»; }',
      description: 'the unit `turn`',
      message: messages.rejected('turn', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)vw»; }',
      description: 'the unit `vw`',
      message: messages.rejected('vw', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)Hz»; }',
      description: 'the unit `Hz`',
      message: messages.rejected('Hz', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)kHz»; }',
      description: 'the unit `kHz`',
      message: messages.rejected('kHz', 'var(--n)'),
    },
    {
      code: '.a { --value: «var(--n)Q»; }',
      description: 'the unit `Q`',
      message: messages.rejected('Q', 'var(--n)'),
    },
  ],
});

/* Syntax only a preprocessor can resolve */
testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,
  accept: [
    { code: '$width: 10px; .a { width: $width; }', description: 'a variable' },
    {
      code: '$width: var(--n)px;',
      description: 'a variable that holds the pattern',
    },
    {
      code: '.a { width: calc(#{$n}px + 1px); }',
      description: 'interpolation, which does join a unit',
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.a { width: var(--n)px; }',
    message: messages.rejected('px', 'var(--n)'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'width: calc(var(--n) * 1px)', selector: '.class' },
  reject: { body: 'width: var(--n)px', selector: '.class' },
  ruleName: name,
});
