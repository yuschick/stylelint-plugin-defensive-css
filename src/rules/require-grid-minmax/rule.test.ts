import { messages, name } from './meta';

/* Test the default configuration */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { display: grid; grid-template-columns: subgrid; }',
      description: 'grid-template-columns with subgrid is acceptable',
    },
    {
      code: '.class { display: grid; grid-template-columns: minmax(0, 1fr) 250px; }',
      description: 'grid-template-columns with minmax(0, 1fr) is acceptable',
    },
    {
      code: '.class { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); }',
      description:
        'grid-template-columns with repeat() wrapping minmax(0, 1fr) is acceptable',
    },
    {
      code: '.class { grid-template-columns: minmax(100px, 1fr); }',
      description:
        'grid-template-columns with a non-zero minmax() minimum is acceptable',
    },
    {
      code: '.class { grid-template-columns: fit-content(1fr); }',
      description:
        'grid-template-columns with 1fr inside fit-content() is acceptable',
    },
    {
      code: '.class { grid-template-columns: 250px 500px auto; }',
      description: 'grid-template-columns without any 1fr value is acceptable',
    },
    {
      code: '.class { grid-template-columns: repeat(3, 100px); }',
      description:
        'grid-template-columns with fixed repeat() sizes is acceptable',
    },
    {
      code: '.class { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      description:
        'grid-template-columns with repeat() count wrapping minmax() is acceptable',
    },
    {
      code: '.class { grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); }',
      description:
        'grid-template-columns with auto-fit repeat() wrapping minmax() is acceptable',
    },
    {
      code: '.class { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }',
      description:
        'grid-template-columns with auto-fill repeat() wrapping minmax() is acceptable',
    },
    {
      code: '.class { grid-template-columns: minmax(0, 1fr) minmax(100px, 1fr); }',
      description:
        'grid-template-columns with multiple protected minmax() values is acceptable',
    },
    {
      code: '.class { grid-template-columns: fit-content(200px) minmax(0, 1fr); }',
      description:
        'grid-template-columns mixing fit-content() and minmax() is acceptable',
    },
    {
      code: '.class { grid-template-columns: 2fr 3fr; }',
      description:
        'grid-template-columns with only non-1fr fr units is not flagged',
    },
    {
      code: '.class { grid-auto-columns: minmax(0, 1fr); }',
      description: 'grid-auto-columns with minmax(0, 1fr) is acceptable',
    },
    {
      code: '.class { grid-auto-columns: repeat(auto-fit, minmax(0, 1fr)); }',
      description:
        'grid-auto-columns with auto-fit repeat() wrapping minmax() is acceptable',
    },
    {
      code: '.class { grid-auto-columns: 100px; }',
      description: 'grid-auto-columns without any 1fr value is acceptable',
    },
    {
      code: '.class { grid-template-rows: 1fr 250px; }',
      description: 'grid-template-rows is not checked by this rule',
    },
    {
      code: '.class { grid-auto-rows: 1fr; }',
      description: 'grid-auto-rows is not checked by this rule',
    },
    {
      code: '.class { grid: 1fr / 1fr; }',
      description: 'grid shorthand is not checked by this rule',
    },
    {
      code: '.class { flex: 1 1 0; }',
      description: 'unrelated declarations are ignored',
    },
    {
      code: '.class { grid-template-columns: repeat(auto-fit, minmax(var(--min-width, 250px), 1fr)); }',
      description: 'should allow 1fr as minmax() value',
    },
    {
      code: '.class { grid-template-columns: minmax(min(100%, var(--x)), 1fr); }',
      description:
        'should allow 1fr in minmax() with a nested function argument',
    },
    {
      code: '.class { grid-template-columns: repeat(auto-fill, minmax(min(100%, max(10rem, calc(var(--x) * 2))), 1fr)); }',
      description:
        'should allow 1fr in minmax() with deeply nested function arguments',
    },
    {
      code: '.class { grid-template-columns: fit-content(min(100%, var(--x))) minmax(0, 1fr); }',
      description: 'should allow fit-content() with a nested function argument',
    },
    {
      code: '.class { grid-template-columns: 11fr 2.1fr; }',
      description:
        'should not treat other fr values containing "1fr" as raw 1fr',
    },
  ],
  reject: [
    {
      code: '.class { display: grid; grid-template-columns: 1fr 250px; }',
      description: 'grid-template-columns with a single raw 1fr is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: 1fr; }',
      description: 'grid-template-columns with only a raw 1fr is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: «1fr» «1fr» «1fr»; }',
      description: 'each raw 1fr is reported on its own',
      warnings: [
        { message: messages.rejected },
        { message: messages.rejected },
        { message: messages.rejected },
      ],
    },
    {
      code: '.class { grid-template-columns: 250px «1fr» 2fr; }',
      description:
        'grid-template-columns mixing fixed, raw 1fr, and other fr units is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: repeat(3, 1fr); }',
      description:
        'grid-template-columns with a raw 1fr inside repeat() is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: minmax(0, 1fr) 1fr; }',
      description:
        'grid-template-columns with a raw 1fr alongside a protected minmax() is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: fit-content(1fr) 1fr; }',
      description:
        'grid-template-columns with a raw 1fr alongside a protected fit-content() is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: repeat(auto-fit, 1fr); }',
      description:
        'grid-template-columns with a raw 1fr inside an auto-fit repeat() is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: repeat(auto-fill, 1fr); }',
      description:
        'grid-template-columns with a raw 1fr inside an auto-fill repeat() is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: repeat(2,1fr); }',
      description:
        'grid-template-columns with a raw 1fr inside repeat() with no spacing is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: repeat(2, minmax(0, 1fr)) 1fr; }',
      description:
        'grid-template-columns with a raw 1fr after a protected repeat() is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: minmax(0, 1fr) minmax(100px, 1fr) 1fr; }',
      description:
        'grid-template-columns with a raw 1fr among multiple protected minmax() values is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-auto-columns: 1fr; }',
      description: 'grid-auto-columns with a raw 1fr is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-auto-columns: «1fr» «1fr»; }',
      description: 'each raw 1fr of grid-auto-columns is reported on its own',
      warnings: [
        { message: messages.rejected },
        { message: messages.rejected },
      ],
    },
    {
      code: '.class { grid-auto-columns: minmax(0, 1fr) 1fr; }',
      description:
        'grid-auto-columns with a raw 1fr alongside a protected minmax() is rejected',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: 1fr; grid-auto-columns: 1fr; }',
      description:
        'both grid-template-columns and grid-auto-columns are reported independently',
      warnings: [
        { message: messages.rejected },
        { message: messages.rejected },
      ],
    },
  ],
});

/* Test the default configuration with autofix enabled */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  fix: true,
  ruleName: name,

  accept: [
    {
      code: '.class { grid-template-columns: minmax(0, 1fr) 250px; }',
      description: 'already safe minmax(0, 1fr) is left unchanged',
    },
  ],
  reject: [
    {
      code: '.class { grid-template-columns: minmax(min(100%, var(--x)), 1fr) 1fr; }',
      fixed:
        '.class { grid-template-columns: minmax(min(100%, var(--x)), 1fr) minmax(0, 1fr); }',
      description:
        'fix only the raw 1fr next to a minmax() with a nested function argument',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: 1fr 250px; }',
      fixed: '.class { grid-template-columns: minmax(0, 1fr) 250px; }',
      description: 'fix a single raw 1fr to minmax(0, 1fr)',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: 1fr 1fr 1fr; }',
      fixed:
        '.class { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr); }',
      description: 'fix every raw 1fr to minmax(0, 1fr)',
      warnings: [
        { message: messages.rejected },
        { message: messages.rejected },
        { message: messages.rejected },
      ],
    },
    {
      code: '.class { grid-template-columns: repeat(3, 1fr); }',
      fixed: '.class { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      description: 'fix a raw 1fr inside repeat()',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: minmax(0, 1fr) 1fr; }',
      fixed: '.class { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }',
      description:
        'fix only the raw 1fr and leave the protected minmax() untouched',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: repeat(auto-fit, 1fr); }',
      fixed:
        '.class { grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); }',
      description: 'fix a raw 1fr inside an auto-fit repeat()',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: repeat(auto-fill, 1fr); }',
      fixed:
        '.class { grid-template-columns: repeat(auto-fill, minmax(0, 1fr)); }',
      description: 'fix a raw 1fr inside an auto-fill repeat()',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: repeat(2, minmax(0, 1fr)) 1fr; }',
      fixed:
        '.class { grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(0, 1fr); }',
      description: 'fix only the raw 1fr after a protected repeat()',
      message: messages.rejected,
    },
    {
      code: '.class { grid-template-columns: minmax(0, 1fr) minmax(100px, 1fr) 1fr; }',
      fixed:
        '.class { grid-template-columns: minmax(0, 1fr) minmax(100px, 1fr) minmax(0, 1fr); }',
      description:
        'fix only the raw 1fr among multiple protected minmax() values',
      message: messages.rejected,
    },
    {
      code: '.class { grid-auto-columns: 1fr; }',
      fixed: '.class { grid-auto-columns: minmax(0, 1fr); }',
      description: 'fix a raw 1fr on grid-auto-columns',
      message: messages.rejected,
    },
  ],
});

/* Test the ignore configuration */
testRule({
  caseVariants: true,
  config: [true, { ignore: ['/^\\.grid-/', '.legacy-layout'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.legacy-layout { grid-template-columns: 1fr 250px; }',
      description: 'ignored selector with exact string match is not flagged',
    },
    {
      code: '.grid-wrapper { grid-template-columns: 1fr; }',
      description: 'selector matching regex pattern is ignored',
    },
    {
      code: '.grid-wrapper { grid-auto-columns: 1fr 1fr; }',
      description: 'grid-auto-columns on an ignored selector is not flagged',
    },
    {
      code: '.grid-wrapper { .child { grid-template-columns: 1fr; } }',
      description:
        'a nested rule compared as its flat `.grid-wrapper .child`, which the regex matches',
    },
    {
      code: '.legacy-layout { @media (min-width: 40em) { grid-template-columns: 1fr 250px; } }',
      description: 'an ignored selector around a condition',
    },
  ],
  reject: [
    {
      code: '.other { grid-template-columns: 1fr 250px; }',
      description: 'non-ignored selector is still flagged',
      message: messages.rejected,
    },
    {
      code: '.legacy-layout-v2 { grid-template-columns: 1fr 250px; }',
      description: 'a plain string matches the whole selector, not a part',
      message: messages.rejected,
    },
    {
      code: '.layout-grid { grid-template-columns: 1fr; }',
      description:
        'selector not matching the anchored regex pattern is still flagged',
      message: messages.rejected,
    },
    {
      code: '.wrapper { .legacy-layout { grid-template-columns: 1fr 250px; } }',
      description:
        'a nested rule compared as its flat `.wrapper .legacy-layout`, which the plain string does not equal',
      message: messages.rejected,
    },
    {
      code: '.legacy-layout { .child { grid-template-columns: 1fr 250px; } }',
      description:
        'a rule nested in an ignored selector, as the flat `.legacy-layout .child`',
      message: messages.rejected,
    },
    {
      code: '.legacy-layout, .other { grid-template-columns: 1fr 250px; }',
      description: 'a list where one selector is not ignored',
      message: messages.rejected,
    },
    {
      code: '.wrapper { .child { grid-template-columns: minmax(0, 1fr) 1fr; } }',
      description:
        'raw 1fr is still flagged when no ancestor selector matches the ignore pattern',
      message: messages.rejected,
    },
  ],
});

/* Stylelint's `disableFix` reports the problem without fixing it */
testRule({
  caseVariants: true,
  config: [true, { disableFix: true }],
  parsers: ['scss', 'less'],
  fix: true,
  ruleName: name,

  reject: [
    {
      code: '.class { grid-template-columns: 1fr 1fr; }',
      description: 'is left unchanged with disableFix',
      warnings: [
        { message: messages.rejected },
        { message: messages.rejected },
      ],
      unfixable: true,
    },
  ],
});

/* Only a real `1fr` track counts, and the fix leaves everything else alone */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  fix: true,
  ruleName: name,

  accept: [
    {
      code: '.a { grid-template-columns: var(--col-1fr); }',
      description: '1fr at the end of a custom property name',
    },
    {
      code: '.a { grid-template-columns: var(--columns); }',
      description: 'a custom property with no known value',
    },
    {
      code: '.a { grid-template-columns: minmax(0, var(--max, 1fr)); }',
      description: 'a fallback inside minmax()',
    },
    {
      code: '.a { --grid-template-columns: 1fr; }',
      description: 'a custom property that only contains the name',
    },
    {
      code: '.a { grid-template-columns: "1fr"; }',
      description: '1fr inside a string',
    },
    {
      code: '.a { grid-template-columns: [a-1fr] 2fr [b-1fr]; }',
      description: '1fr inside line names',
    },
    {
      code: '.a { grid-template-columns: /* 1fr */ 2fr; }',
      description: '1fr inside a comment',
    },
    {
      code: '.a { grid-template-columns: MINMAX(0, 1FR); }',
      description: 'uppercase minmax()',
    },
    {
      code: '.a { grid-template-columns: get-columns(1fr); }',
      description: 'an argument to a Sass function',
    },
    {
      code: '.a { grid-template-columns: 1fr * 2; }',
      description: 'Sass arithmetic',
    },
    {
      code: '.a { grid-template-columns: calc(1fr * 2); }',
      description: '1fr inside calc()',
    },
  ],
  reject: [
    {
      code: '.a { grid-template-columns: 11fr 1fr; }',
      description: 'beside a longer number that ends in 1fr',
      fixed: '.a { grid-template-columns: 11fr minmax(0, 1fr); }',
      message: messages.rejected,
      column: 34,
      endColumn: 37,
      endLine: 1,
      line: 1,
    },
    {
      code: '.a { grid-template-columns: 1.1fr 1fr; }',
      description: 'beside a decimal that ends in 1fr',
      fixed: '.a { grid-template-columns: 1.1fr minmax(0, 1fr); }',
      message: messages.rejected,
    },
    {
      code: '.a { GRID-TEMPLATE-COLUMNS: 1FR; }',
      description: 'uppercase property and unit',
      fixed: '.a { GRID-TEMPLATE-COLUMNS: minmax(0, 1fr); }',
      message: messages.rejected,
    },
    {
      code: '.a { grid-template-columns: «1.0fr» «+1fr»; }',
      description: 'other ways to write 1fr',
      fixed: '.a { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }',
      warnings: [
        { message: messages.rejected },
        { message: messages.rejected },
      ],
    },
    {
      code: '.a { grid-template-columns: repeat(2, var(--size, 1fr)); }',
      description: 'a fallback that becomes a track',
      fixed:
        '.a { grid-template-columns: repeat(2, var(--size, minmax(0, 1fr))); }',
      message: messages.rejected,
    },
    {
      code: '.a { grid-template-columns: «1fr» /* 1fr */ «1fr»; }',
      description: 'a comment between tracks, which the fix keeps',
      fixed:
        '.a { grid-template-columns: minmax(0, 1fr) /* 1fr */ minmax(0, 1fr); }',
      warnings: [
        { message: messages.rejected },
        { message: messages.rejected },
      ],
    },
    {
      code: '.a { grid-template-columns: [a] 1fr [b-1fr] 2fr; }',
      description: 'between line names',
      fixed: '.a { grid-template-columns: [a] minmax(0, 1fr) [b-1fr] 2fr; }',
      message: messages.rejected,
    },
  ],
});

testStandardOptions({
  ignore: '.grid',
  reject: {
    code: '.grid { grid-template-columns: 1fr 250px; }',
    message: messages.rejected,
  },
  ruleName: name,
});

testNesting({
  accept: {
    body: 'display: grid; grid-template-columns: subgrid',
    selector: '.class',
  },
  reject: {
    body: 'display: grid; grid-template-columns: 1fr 250px',
    selector: '.class',
  },
  ruleName: name,
});
