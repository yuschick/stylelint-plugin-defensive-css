import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.title { font-size: 1.5rem; }',
      description: 'static rem font-size',
    },
    {
      code: '.title { font-size: 16px; }',
      description: 'static px font-size',
    },
    {
      code: '.title { font-size: var(--fs); }',
      description: 'CSS variable font-size',
    },
    {
      code: '.title { font-size: calc(1rem + 2px); }',
      description: 'calc() without clamp()',
    },
    {
      code: '.title { font: italic 1.2em "Fira Sans", sans-serif; }',
      description: 'font shorthand without clamp()',
    },
    {
      code: '.title { font-size: clamp(10px, 20px, 50px); }',
      description: 'clamp with only px — no viewport unit in preferred',
    },
    {
      code: '.title { font-size: clamp(1rem, 2rem, 5rem); }',
      description: 'clamp with only rem — no viewport unit in preferred',
    },
    {
      code: '.title { font-size: clamp(1rem, 50%, 3rem); }',
      description: 'clamp with percentage preferred — not a viewport unit',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw, 25px); }',
      description: 'exact 2.5x ratio — boundary safe',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw, 20px); }',
      description: 'ratio of 2.0',
    },
    {
      code: '.title { font-size: clamp(16px, 3vw, 18px); }',
      description: 'small range — ratio 1.125',
    },
    {
      code: '.title { font-size: clamp(1rem, 2vw, 2.5rem); }',
      description: 'safe 2.5x ratio using rem',
    },
    {
      code: '.title { font-size: clamp(1em, 3vw, 2em); }',
      description: 'safe ratio using em',
    },
    {
      code: '.title { font: clamp(10px, 5vw, 25px) / 1.5 "Helvetica", sans-serif; }',
      description: 'font shorthand with safe clamp ratio',
    },
    {
      code: '.title { font: italic clamp(1rem, 2vw, 2.5rem) "Arial", sans-serif; }',
      description: 'font shorthand with style and safe clamp ratio',
    },
    {
      code: '.title { font-size: clamp(10px, 5vh, 25px); }',
      description: 'vh in preferred — safe ratio',
    },
    {
      code: '.title { font-size: clamp(10px, 5vi, 25px); }',
      description: 'vi in preferred — safe ratio',
    },
    {
      code: '.title { font-size: clamp(10px, 5vb, 25px); }',
      description: 'vb in preferred — safe ratio',
    },
    {
      code: '.title { font-size: clamp(10px, 5dvw, 25px); }',
      description: 'dvw in preferred — safe ratio',
    },
    {
      code: '.title { font-size: clamp(10px, 5svh, 25px); }',
      description: 'svh in preferred — safe ratio',
    },
    {
      code: '.title { font-size: clamp(10px, 5lvmin, 25px); }',
      description: 'lvmin in preferred — safe ratio',
    },
    {
      code: '.title { font-size: clamp(1rem, 0.5rem + 2vw, 2.5rem); }',
      description: 'calc-style preferred with rem + vw — safe ratio',
    },
    {
      code: '.title { font-size: clamp(16px, 14px + 0.5vw, 40px); }',
      description: 'calc-style preferred with px + vw — ratio exactly 2.5',
    },
    {
      code: '.title { font-size: clamp(10px, min(5vw, 2rem), 25px); }',
      description:
        'preferred min() with inner comma parses correctly (safe ratio)',
    },
    {
      code: '.box { width: clamp(100px, 50vw, 500px); }',
      description: 'clamp on width — not font-size',
    },
    {
      code: '.box { height: clamp(10px, 5vw, 100px); }',
      description: 'clamp on height — not font-size',
    },
    {
      code: '.title { font-size: clamp( 10px , 5vw , 25px ); }',
      description: 'extra whitespace inside clamp()',
    },
    {
      code: '.title { font-size: clamp(10px,5vw,25px); }',
      description: 'no whitespace inside clamp()',
    },
    {
      code: '.title { font-size: clamp(var(--min), 5vw, 25px); }',
      description: 'var() in min — cannot verify ratio, benefit of the doubt',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw, var(--max)); }',
      description: 'var() in max — cannot verify ratio, benefit of the doubt',
    },
    {
      code: '.title { font-size: my-clamp(10px, 5vw, 50px); }',
      description: 'A longer function name.',
    },
    {
      code: '.title { font: 1rem "clamp(10px, 5vw, 50px)"; }',
      description: 'A string.',
    },
    {
      code: '.title { font-size: 1rem /* clamp(10px, 5vw, 50px) */; }',
      description: 'A comment.',
    },
    {
      code: '.title { font-size: clamp(10px, 20px /* 5vw */, 50px); }',
      description: 'A viewport unit in a comment.',
    },
    {
      code: '.title { --font-size: clamp(10px, 5vw, 50px); }',
      description: 'A custom property, which may not be a font size.',
    },
    {
      code: '.title { font-size: clamp(10px, var(--5vw), 50px); }',
      description: 'A viewport unit in a custom property name.',
    },
    {
      code: '.title { font-size: clamp(0px, 5vw, 0px); }',
      description: 'A max of zero, which is never more than the min.',
    },
    {
      code: '.title { font-size: clamp(0.94rem, 5vw, 2.35rem); }',
      description: 'A ratio of exactly 2.5, which division rounds up.',
    },
    {
      code: '.title { font: 1rem / clamp(1rem, 5vw, 5rem) serif; }',
      description: 'A line height, which is not a font size.',
    },
    {
      code: '.title { font-size: calc(1rem + clamp(0rem, 2vw, 1rem)); }',
      description:
        'A clamp() that adds to a size, so its ratio is not the ratio of the font size.',
    },
    {
      code: '.title { font-size: calc((clamp(0rem, 2vw, 1rem)) - 1rem); }',
      description: 'A clamp() in parentheses that is part of a sum.',
    },
    {
      code: '.title { font-size: min(2rem, clamp(1rem, 5vw, 5rem)); }',
      description: 'A clamp() limited by another function.',
    },
    {
      code: '.title { font-size: clamp(env(--min), 5vw, 25px); }',
      description: 'env() cannot be known.',
    },
    {
      code: '.title { font-size: clamp(rem(16), 5vw, rem(48)); }',
      description: 'A custom function cannot be known.',
    },
    {
      code: '.title { font-size: clamp(calc(var(--min) * 2), 5vw, 50px); }',
      description: 'A var() nested in calc() cannot be known.',
    },
    {
      code: '.title { font-size: clamp(1rem, 5vw, none); }',
      description: 'A max of none cannot be compared.',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw); }',
      description: 'A clamp() without a max is invalid.',
    },
  ],

  reject: [
    {
      code: '.title { font-size: «clamp(10px, 5vw, 50px)»; }',
      description: 'ratio of 5.0 — well above safe limit',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(10px, 5vw, 26px)»; }',
      description: 'ratio of 2.6 — just above safe limit',
      message: messages.exceedsRatio('10px', '26px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(16px, 4vw, 48px)»; }',
      description: "ratio of 3.0 — the article's original failing example",
      message: messages.exceedsRatio('16px', '48px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(1rem, 2vw, 3rem)»; }',
      description: 'ratio of 3.0 using rem',
      message: messages.exceedsRatio('1rem', '3rem', 2.5),
    },
    {
      code: '.title { font-size: «clamp(0.5rem, 2vw, 2rem)»; }',
      description: 'ratio of 4.0 using rem',
      message: messages.exceedsRatio('0.5rem', '2rem', 2.5),
    },
    {
      code: '.title { font-size: «clamp(1em, 3vw, 4em)»; }',
      description: 'ratio of 4.0 using em',
      message: messages.exceedsRatio('1em', '4em', 2.5),
    },
    {
      code: '.title { font: «clamp(10px, 5vw, 50px)» / 1.5 "Helvetica", sans-serif; }',
      description: 'font shorthand with unsafe clamp ratio',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font: bold «clamp(1rem, 3vw, 4rem)» "Arial", sans-serif; }',
      description: 'font shorthand with weight and unsafe clamp ratio',
      message: messages.exceedsRatio('1rem', '4rem', 2.5),
    },
    {
      code: '.title { font-size: «clamp(10px, 3vh, 50px)»; }',
      description: 'vh in preferred — unsafe ratio',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(10px, 3vmin, 50px)»; }',
      description: 'vmin in preferred — unsafe ratio',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(10px, 3dvw, 50px)»; }',
      description: 'dvw in preferred — unsafe ratio',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(1rem, 0.5rem + 2vw, 3rem)»; }',
      description: 'calc-style preferred — unsafe ratio of 3.0',
      message: messages.exceedsRatio('1rem', '3rem', 2.5),
    },
    {
      code: '.title { font-size: «clamp(10px, min(5vw, 2rem), 50px)»; }',
      description:
        'preferred min() with inner comma parses correctly (unsafe ratio)',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(10px, var(--fluid, 5vw), 50px)»; }',
      description: 'preferred var() fallback with inner comma parses correctly',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(1rem, 5vw, 40px)»; }',
      description: 'mixed units (rem min, px max)',
      message: messages.unresolvable('clamp(1rem, 5vw, 40px)'),
    },
    {
      code: '.title { font-size: «clamp(16px, 3vw, 2.5rem)»; }',
      description: 'mixed units (px min, rem max)',
      message: messages.unresolvable('clamp(16px, 3vw, 2.5rem)'),
    },
    {
      code: '.title { font-size: «clamp(0, 5vw, 25px)»; }',
      description: 'unitless 0 as min — treated as unresolvable',
      message: messages.unresolvable('clamp(0, 5vw, 25px)'),
    },
    {
      code: '.title { font-size: «clamp(10px, 5vw, 0)»; }',
      description: 'unitless 0 as max — treated as unresolvable',
      message: messages.unresolvable('clamp(10px, 5vw, 0)'),
    },
    {
      code: '.title { font-size: «clamp(0, 5vw, 0)»; }',
      description: 'unitless 0 for both min and max — treated as unresolvable',
      message: messages.unresolvable('clamp(0, 5vw, 0)'),
    },
    {
      code: '.title { font-size: «clamp(16, 5vw, 48)»; }',
      description: 'unitless numbers in min and max — treated as unresolvable',
      message: messages.unresolvable('clamp(16, 5vw, 48)'),
    },
    {
      code: '.title { font-size: «clamp(max(16px, 2vw), 5vw, 48px)»; }',
      description: 'using max() function in min — treated as unresolvable',
      message: messages.unresolvable('clamp(max(16px, 2vw), 5vw, 48px)'),
    },
    {
      code: '.title { font-size: «clamp(16px, 5vw, min(2vb,48px))»; }',
      description: 'using min() function in max — treated as unresolvable',
      message: messages.unresolvable('clamp(16px, 5vw, min(2vb,48px))'),
    },
    {
      code: '.title { font-size: «Clamp(10Px, 5vW, 50pX)»; }',
      description: 'Mixed case.',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: /* fluid */ «clamp(10px, 5vw, 50px)»; }',
      description: 'A comment before the value, which the range counts.',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(10px, 5vw, 50px)» !important; }',
      description: 'An important declaration.',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(0px, 5vw, 25px)»; }',
      description: 'A min of zero, which any max is more than.',
      message: messages.exceedsRatio('0px', '25px', 2.5),
    },
    {
      code: '.title { font-size: «clamp(100%, 5vw, 300%)»; }',
      description: 'Percentages.',
      message: messages.exceedsRatio('100%', '300%', 2.5),
    },
    {
      code: '.title { font-size: «clamp(+1e1px, 5vw, .5e2px)»; }',
      description: 'Signs and exponents.',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
    {
      code: '.title { font: «clamp(1rem, 5vw, 5rem)» / clamp(1rem, 5vw, 6rem) serif; }',
      description: 'A font size beside a line height.',
      message: messages.exceedsRatio('1rem', '5rem', 2.5),
    },
    {
      code: '.title { font-size: calc(«clamp(1rem, 5vw, 5rem)» * 1.2); }',
      description: 'A scaled clamp(), which keeps its ratio.',
      message: messages.exceedsRatio('1rem', '5rem', 2.5),
    },
    {
      code: '.title { font-size: var(--size, calc((«clamp(1rem, 5vw, 5rem)»))); }',
      description: 'A var() fallback.',
      message: messages.exceedsRatio('1rem', '5rem', 2.5),
    },
    {
      code: '.title { font: «clamp(1rem, 5vw, 40px)» / 1.5 serif; }',
      description: 'Mixed units in the font shorthand.',
      message: messages.unresolvable('clamp(1rem, 5vw, 40px)'),
    },
    {
      code: '.title { font-size: «clamp(calc(1rem + 2px), 5vw, (3rem))»; }',
      description: 'Bounds that need calculating.',
      message: messages.unresolvable('clamp(calc(1rem + 2px), 5vw, (3rem))'),
    },
    {
      code: '.title { font-size: var(--a, «clamp(1px, 5vw, 5px)») var(--b, «clamp(1px, 5vw, 6px)»); }',
      description: 'Every clamp() is reported on its own.',
      warnings: [
        { message: messages.exceedsRatio('1px', '5px', 2.5) },
        { message: messages.exceedsRatio('1px', '6px', 2.5) },
      ],
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { maxRatio: 2 }],
  ruleName: name,

  accept: [
    {
      code: '.title { font-size: clamp(10px, 5vw, 20px); }',
      description: 'exact 2.0x ratio — boundary safe with maxRatio: 2',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw, 15px); }',
      description: 'ratio of 1.5 — well within maxRatio: 2',
    },
    {
      code: '.title { font-size: clamp(1rem, 2vw, 2rem); }',
      description: 'exact 2.0x ratio using rem',
    },
  ],
  reject: [
    {
      code: '.title { font-size: «clamp(10px, 5vw, 25px)»; }',
      description: 'ratio of 2.5 — exceeds maxRatio: 2',
      message: messages.exceedsRatio('10px', '25px', 2),
    },
    {
      code: '.title { font-size: «clamp(10px, 5vw, 21px)»; }',
      description: 'ratio of 2.1 — just above maxRatio: 2',
      message: messages.exceedsRatio('10px', '21px', 2),
    },
    {
      code: '.title { font-size: «clamp(1rem, 2vw, 3rem)»; }',
      description: 'ratio of 3.0 using rem — exceeds maxRatio: 2',
      message: messages.exceedsRatio('1rem', '3rem', 2),
    },
    {
      code: '.title { font-size: «clamp(0, 5vw, 25px)»; }',
      description: 'unitless 0 as min — treated as unresolvable',
      message: messages.unresolvable('clamp(0, 5vw, 25px)'),
    },
    {
      code: '.title { font-size: «clamp(10px, 5vw, 0)»; }',
      description: 'unitless 0 as max — treated as unresolvable',
      message: messages.unresolvable('clamp(10px, 5vw, 0)'),
    },
    {
      code: '.title { font-size: «clamp(0, 5vw, 0)»; }',
      description: 'unitless 0 for both min and max — treated as unresolvable',
      message: messages.unresolvable('clamp(0, 5vw, 0)'),
    },
    {
      code: '.title { font-size: «clamp(16, 5vw, 48)»; }',
      description: 'unitless numbers in min and max — treated as unresolvable',
      message: messages.unresolvable('clamp(16, 5vw, 48)'),
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { maxRatio: 3 }],
  ruleName: name,

  accept: [
    {
      code: '.title { font-size: clamp(10px, 5vw, 25px); }',
      description: 'ratio of 2.5 — safe with maxRatio: 3',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw, 30px); }',
      description: 'exact 3.0x ratio — boundary safe with maxRatio: 3',
    },
  ],
  reject: [
    {
      code: '.title { font-size: «clamp(10px, 5vw, 31px)»; }',
      description: 'ratio of 3.1 — just above maxRatio: 3',
      message: messages.exceedsRatio('10px', '31px', 3),
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { reportUnresolvable: false }],
  ruleName: name,

  accept: [
    {
      code: '.title { font-size: clamp(1rem, 5vw, 40px); }',
      description:
        'mixed units silently ignored when reportUnresolvable: false',
    },
    {
      code: '.title { font-size: clamp(var(--min), 5vw, 25px); }',
      description: 'var() in min — cannot verify ratio, benefit of the doubt',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw, var(--max)); }',
      description: 'var() in max — cannot verify ratio, benefit of the doubt',
    },
    {
      code: '.title { font-size: clamp(16px, 3vw, 2.5rem); }',
      description:
        'mixed units (px/rem) silently ignored when reportUnresolvable: false',
    },
  ],
  reject: [
    {
      code: '.title { font-size: «clamp(10px, 5vw, 50px)»; }',
      description: 'unsafe ratio still reported when reportUnresolvable: false',
      message: messages.exceedsRatio('10px', '50px', 2.5),
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { reportUnresolvable: true }],
  ruleName: name,

  accept: [
    {
      code: '.title { font-size: clamp(var(--min), 5vw, 25px); }',
      description: 'var() in min — cannot verify ratio, benefit of the doubt',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw, var(--max)); }',
      description: 'var() in max — cannot verify ratio, benefit of the doubt',
    },
  ],
  reject: [
    {
      code: '.title { font-size: «clamp(1rem, 5vw, 40px)»; }',
      description: 'mixed units reported when reportUnresolvable: true',
      message: messages.unresolvable('clamp(1rem, 5vw, 40px)'),
    },
  ],
});

/* Stylelint applies the severity, so `defaultSeverity` is respected */
testRule({
  caseVariants: true,
  config: [true],
  defaultSeverity: 'warning',
  ruleName: name,

  reject: [
    {
      code: '.title { font-size: «clamp(10px, 5vw, 50px)»; }',
      description: 'an unsafe ratio takes the default severity',
      message: messages.exceedsRatio('10px', '50px', 2.5),
      severity: 'warning',
    },
    {
      code: '.title { font-size: «clamp(1rem, 5vw, 50px)»; }',
      description: 'an unresolvable ratio takes the default severity',
      message: messages.unresolvable('clamp(1rem, 5vw, 50px)'),
      severity: 'warning',
    },
  ],
});

/* An option's own severity overrides the rule's */
testRule({
  caseVariants: true,
  config: [true, { reportUnresolvable: [true, { severity: 'error' }] }],
  defaultSeverity: 'warning',
  ruleName: name,

  reject: [
    {
      code: '.title { font-size: «clamp(1rem, 5vw, 50px)»; }',
      description: 'an unresolvable ratio takes its own severity',
      message: messages.unresolvable('clamp(1rem, 5vw, 50px)'),
      severity: 'error',
    },
  ],
});

/* Sizes that viewport units set or limit on their own */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.title { font-size: calc(1rem + 5vw); }',
      description: 'A sum with a part that grows.',
    },
    {
      code: '.title { font-size: max(1rem, 5vw); }',
      description: 'A minimum that grows.',
    },
    {
      code: '.title { font-size: min(1rem + 5vw, 3rem); }',
      description: 'A limit with a part that grows.',
    },
    {
      code: '.title { font-size: 5cqi; }',
      description: 'A container unit.',
    },
    {
      code: '.title { font-size: calc(5vw * var(--scale)); }',
      description: 'A scale that cannot be known.',
    },
    {
      code: '.title { font-size: var(--size); --size: 5vw; }',
      description: 'A custom property, which may not be a font size.',
    },
    {
      code: '.title { font: 1rem / 5vw serif; }',
      description: 'A line height, which is not a font size.',
    },
    {
      code: '.title { width: 5vw; line-height: 5vw; }',
      description: 'Other properties.',
    },
    {
      code: '.title { font: 1rem "5vw"; }',
      description: 'A string.',
    },
  ],

  reject: [
    {
      code: '.title { font-size: «5vw»; }',
      description: 'Only a viewport unit.',
      message: messages.viewportSize('5vw'),
    },
    {
      code: '.title { font-size: «min(5vw, 3rem)»; }',
      description: 'A size limited by a viewport unit.',
      message: messages.viewportSize('min(5vw, 3rem)'),
    },
    {
      code: '.title { font-size: «calc(2vw * 1.5)»; }',
      description: 'A scaled viewport unit.',
      message: messages.viewportSize('calc(2vw * 1.5)'),
    },
    {
      code: '.title { font: italic 700 «4dvw» / 1.5 serif; }',
      description: 'The font shorthand.',
      message: messages.viewportSize('4dvw'),
    },
    {
      code: '.title { font-size: var(--size, «5vw»); }',
      description: 'A var() fallback.',
      message: messages.viewportSize('5vw'),
    },
    {
      code: '.title { font-size: /* fluid */ «5vh» !important; }',
      description: 'A comment and an important declaration.',
      message: messages.viewportSize('5vh'),
    },
    {
      code: '.title { font-size: «clamp(none, 5vw, 50px)»; }',
      description: 'A clamp() without a min, which is a min().',
      message: messages.viewportSize('clamp(none, 5vw, 50px)'),
    },
    {
      code: '.title { font-size: «clamp(2vw, 5vw, 8vw)»; }',
      description: 'A clamp() of viewport units, which is reported once.',
      message: messages.viewportSize('clamp(2vw, 5vw, 8vw)'),
    },
    {
      code: '.title { font-size: «clamp(2vw, 5vw, 3rem)»; }',
      description: 'A clamp() with a viewport min, whatever its max.',
      message: messages.viewportSize('clamp(2vw, 5vw, 3rem)'),
    },
    {
      code: '@media (width > 40em) { .title { font-size: «5vw»; } }',
      description: 'A size inside a condition.',
      message: messages.viewportSize('5vw'),
    },
  ],
});

/* The options judge only a clamp(), so neither turns off the check above */
testRule({
  config: [true, { maxRatio: 100, reportUnresolvable: false }],
  ruleName: name,

  reject: [
    {
      code: '.title { font-size: «5vw»; }',
      description: 'A viewport unit, whatever the options.',
      message: messages.viewportSize('5vw'),
    },
  ],
});

/* Values only a preprocessor can resolve */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.title { font-size: clamp($min, 5vw, $max); }',
      description: 'SCSS variables.',
    },
    {
      code: '.title { font-size: clamp(10px, 5vw, 10px * $scale); }',
      description: 'SCSS arithmetic with a variable.',
    },
    {
      code: '.title { font-size: clamp(@min, 5vw, @max); }',
      description: 'Less variables.',
    },
    {
      code: '$font-size: clamp(10px, 5vw, 50px);',
      description: 'An SCSS variable, which may not be a font size.',
    },
    {
      code: '.title { font-size: 5vw * $scale; }',
      description: 'A viewport unit in SCSS arithmetic.',
    },
    {
      code: '.title { font-size: math.div(clamp(10px, 5vw, 50px), 2); }',
      description: 'An SCSS module function.',
    },
  ],
});

testRule({
  config: [true, { reportUnresolvable: [false, { severity: 'warning' }] }],
  ruleName: name,

  accept: [
    {
      code: '.title { font-size: clamp(1rem, 5vw, 40px); }',
      description: 'Turned off with a severity.',
    },
  ],
});

testStandardOptions({
  invalidOptions: [{ maxRatio: 0 }, { maxRatio: [1, 9] }, { maxRatio: [] }],
  reject: {
    code: '.title { font-size: clamp(10px, 5vw, 50px); }',
    message: messages.exceedsRatio('10px', '50px', 2.5),
  },
  ruleName: name,
  toggles: {
    reportUnresolvable: '.title { font-size: clamp(1rem, 5vw, 50px); }',
  },
});

testNesting({
  accept: { body: 'font-size: 1.5rem', selector: '.title' },
  reject: { body: 'font-size: clamp(10px, 5vw, 50px)', selector: '.title' },
  ruleName: name,
});
