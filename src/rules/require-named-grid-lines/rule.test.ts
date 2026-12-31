import { messages, name } from './meta';

/* Test when both columns and rows are enabled (default) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { grid-template-columns: [start] 1fr [end]; }',
      description: 'grid-template-columns with named lines',
    },
    {
      code: '.class { grid-template-columns: [col-start] 1fr [col-middle] 2fr [col-end]; }',
      description: 'grid-template-columns with multiple named lines',
    },
    {
      code: '.class { grid-template-rows: [header] auto [content] 1fr [footer] auto [end]; }',
      description: 'grid-template-rows with multiple named lines',
    },
    {
      code: '.class { grid: [row-start] 1fr [row-end] / [col-start] 1fr [col-end]; }',
      description: 'grid shorthand with named lines for both rows and columns',
    },
    {
      code: '.class { grid-template: [row] 1fr / [col] 1fr; }',
      description: 'grid-template shorthand with named lines',
    },
    {
      code: '.class { grid-template-columns: [a]\n    1fr\n    [b]\n    2fr; }',
      description: 'a value over several lines',
    },
    {
      code: '.class { grid-template-columns: [a]1fr[b]2fr; }',
      description: 'names without a space before the track',
    },
    {
      code: '.class { grid-template-columns: [a] /* 1fr */ 1fr; }',
      description: 'a comment between the name and the track',
    },
    {
      code: '.class { grid-template-columns: [a] minmax(100px, 1fr) [b] fit-content(200px); }',
      description: 'track functions with named lines',
    },
    {
      code: '.class { grid-template-columns: [a] calc(100% - 1rem); }',
      description: 'calc() with a named line',
    },
    {
      code: '.class { grid-template-columns: repeat(3, [col] 1fr); }',
      description: 'repeat() with a named line in each copy',
    },
    {
      code: '.class { grid-template-columns: [a] repeat(auto-fill, [b] 100px [c]) [d]; }',
      description: 'auto-fill repeat() with named lines',
    },
    {
      code: '.class { grid-template-columns: [a] repeat(2, 1fr [b]) 2fr; }',
      description: 'repeat() whose copies end with a name',
    },
    {
      code: '.class { grid-template-columns: [a] repeat(var(--count), 1fr); }',
      description: 'repeat() with a count that may be 1',
    },
    {
      code: '.class { grid-template-columns: subgrid; }',
      description:
        'subgrid inherits tracks and line names from the parent grid',
    },
    {
      code: '.class { grid-template-rows: subgrid [a] repeat(2, [b]); }',
      description: 'subgrid with its own line names',
    },
    {
      code: '.class { grid: subgrid / subgrid; }',
      description: 'grid shorthand with subgrid rows and columns',
    },
    {
      code: '.class { grid-template-columns: none; }',
      description: 'no tracks',
    },
    {
      code: '.class { grid-template-rows: inherit; }',
      description: 'a CSS-wide keyword',
    },
    {
      code: '.class { grid: none; }',
      description: 'grid shorthand without tracks',
    },
    {
      code: '.class { grid: auto-flow dense 100px / [a] 1fr; }',
      description: 'implicit rows, which can not have names',
    },
    {
      code: '.class { grid: [a] 1fr / auto-flow 100px; }',
      description: 'implicit columns, which can not have names',
    },
    {
      code: '.class { grid: "head head" 40px "main side" 1fr / [a] 1fr [b] 1fr; }',
      description: 'rows named by their areas',
    },
    {
      code: '.class { grid-template: "head" 40px "main"; }',
      description: 'rows named by their areas, without columns',
    },
    {
      code: '.class { grid-template: "main aside" auto "body aside" 1fr / 1fr 250px; }',
      description: 'columns named by the areas in the shorthand',
    },
    {
      code: '.class { grid: "head head" 40px "main side" 1fr / repeat(2, 1fr); }',
      description: 'a repeat() whose copies are each named by an area',
    },
    {
      code: '.class { grid-template-areas: "main side"; grid-template-columns: 1fr 250px; }',
      description: 'columns named by grid-template-areas',
    },
    {
      code: '.class { grid-template-columns: 1fr 250px; grid-template-areas: "main side"; }',
      description: 'grid-template-areas after the columns',
    },
    {
      code: '.class { grid-template-areas: "head" "main"; grid-template-rows: auto 1fr; }',
      description: 'rows named by grid-template-areas',
    },
    {
      code: '.class { grid-template: auto 1fr / 1fr; grid-template-areas: "head" "main"; }',
      description: 'grid-template-areas after a shorthand',
    },
    {
      code: '.class { grid-template: "main side" / 1fr 250px; @media (width > 40em) { grid-template-columns: 2fr 1fr; } }',
      description: 'areas from outside the media query',
    },
    {
      code: '.class { grid-template-areas: "main side"; &.wide { grid-template-columns: 1fr 1fr; } }',
      description: 'areas from the rule a nested rule narrows',
    },
    {
      code: '.class { grid-template-areas: var(--areas); grid-template-columns: 1fr 1fr; }',
      description: 'areas in a var(), which are unknown',
    },
    {
      code: '.class { grid-template-columns: 1fr; @media (width < 40em) { grid-template-areas: "a"; } @media (width >= 40em) { grid-template-areas: "b"; } }',
      description: 'areas in media queries that may cover every case',
    },
    {
      code: '.class { grid-template-columns: var(--columns); }',
      description: 'a var(), whose value is unknown',
    },
    {
      code: '.class { grid-template-columns: [a] 1fr var(--rest) 1fr; }',
      description: 'a track after a var(), which may end with a name',
    },
    {
      code: '.class { grid-auto-columns: 1fr; }',
      description: 'implicit tracks, which can not have names',
    },
    {
      code: '.class { --grid-template-columns: 1fr; }',
      description: 'a custom property with a similar name',
    },
  ],

  reject: [
    {
      code: '.class { grid-template-columns: «1fr» «2fr»; }',
      description: 'grid-template-columns without named lines',
      warnings: [
        { message: messages.rejected('1fr', 'grid-template-columns') },
        { message: messages.rejected('2fr', 'grid-template-columns') },
      ],
    },
    {
      code: '.class { grid-template-rows: «100px» [a] auto «min-content»; }',
      description: 'grid-template-rows with one named track',
      warnings: [
        { message: messages.rejected('100px', 'grid-template-rows') },
        { message: messages.rejected('min-content', 'grid-template-rows') },
      ],
    },
    {
      code: '.class { grid-template-columns: [a] 1fr\n    «2fr»; }',
      description: 'a value over several lines',
      message: messages.rejected('2fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid-template-columns: /* [a] 1fr */ «1fr»; }',
      description: 'a name in a comment',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid-template-columns: «minmax(var(--min), 1fr)»; }',
      description: 'a track function, whatever its arguments',
      message: messages.rejected(
        'minmax(var(--min), 1fr)',
        'grid-template-columns',
      ),
    },
    {
      code: '.class { grid-template-columns: «1fr» var(--rest); }',
      description: 'a track before a var()',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid-template-columns: repeat(3, «1fr»); }',
      description: 'repeat() without names',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid-template-columns: [a] repeat(3, «1fr»); }',
      description: 'repeat() where only the first copy has a name',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid-template-columns: repeat(2, [a] 1fr «2fr»); }',
      description: 'a second track without a name in repeat()',
      message: messages.rejected('2fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid-template-columns: repeat(2, «1fr» [a]); }',
      description: 'repeat() where the first copy has no name',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid: «1fr» / [a] 1fr «2fr»; }',
      description: 'grid shorthand, with a single row',
      warnings: [
        { message: messages.rejected('1fr', 'grid') },
        { message: messages.rejected('2fr', 'grid') },
      ],
    },
    {
      code: '.class { grid-template: «1fr» / «2fr»; }',
      description: 'grid-template shorthand',
      warnings: [
        { message: messages.rejected('1fr', 'grid-template') },
        { message: messages.rejected('2fr', 'grid-template') },
      ],
    },
    {
      code: '.class { grid: "head head" 40px / 1fr «2fr»; }',
      description: 'a line inside an area, which has no name',
      message: messages.rejected('2fr', 'grid'),
    },
    {
      code: '.class { grid: "head" 40px / 1fr «2fr»; }',
      description: 'a column beyond the areas',
      message: messages.rejected('2fr', 'grid'),
    },
    {
      code: '.class { grid-template-areas: ". main"; grid-template-columns: «1fr» 2fr; }',
      description: 'a line beside an empty cell',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid-template-areas: "main"; grid-template: none / «1fr»; }',
      description: 'a shorthand, which resets the areas before it',
      message: messages.rejected('1fr', 'grid-template'),
    },
    {
      code: '.class { grid-template-columns: «1fr»; @media print { grid-template-areas: "main"; } }',
      description: 'areas that only apply in a media query',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
    {
      code: '.class { grid-template-areas: "main"; .item { grid-template-columns: «1fr»; } }',
      description: 'areas of a different element',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
  ],
});

/* Mixed case, which `caseVariants` doesn't cover */
testRule({
  config: [true],
  ruleName: name,

  reject: [
    {
      code: '.class { Grid-Template-Columns: Repeat(2, «1FR»); }',
      description: 'quotes the property and track as written',
      message: messages.rejected('1FR', 'Grid-Template-Columns'),
    },
  ],
});

/* Values only a preprocessor can resolve */
testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: '.class { grid-template-columns: $columns; }',
      description: 'an SCSS variable',
    },
    {
      code: '.class { grid-template-columns: [a] $size 1fr; }',
      description: 'a track after an SCSS variable',
    },
    {
      code: '.class { grid-template-columns: minmax(#{$min}, 1fr) 1fr; }',
      description: 'SCSS interpolation',
    },
    {
      code: '.class { @include areas; grid-template-columns: 1fr; }',
      description: 'an @include, which may set areas',
    },
    {
      code: '.class { grid-template-areas: "#{$a} b"; grid-template-columns: 1fr 1fr; }',
      description: 'interpolated areas',
    },
    {
      code: '$grid-template-columns: 1fr;',
      description: 'the definition of an SCSS variable',
    },
  ],
});

testRule({
  config: [true],
  parsers: ['less'],
  ruleName: name,

  accept: [
    {
      code: '.class { grid-template-columns: @columns; }',
      description: 'a Less variable',
    },
    {
      code: '.class { grid-template-columns: [a] @size 1fr; }',
      description: 'a track after a Less variable',
    },
  ],
});

/* Test when columns are disabled and rows are enabled */
testRule({
  config: [true, { columns: false, rows: [true, { severity: 'warning' }] }],
  ruleName: name,

  accept: [
    {
      code: '.class { grid-template-columns: 1fr 2fr; }',
      description: 'columns without names',
    },
    {
      code: '.class { grid: repeat(2, [row-start] 1fr [row-end]) / 1fr 2fr; }',
      description: 'grid shorthand with only its rows named',
    },
  ],

  reject: [
    {
      code: '.class { grid-template-rows: «100px»; }',
      description: 'rows take their own severity',
      message: messages.rejected('100px', 'grid-template-rows'),
      severity: 'warning',
    },
    {
      code: '.class { grid: «100px» / 1fr; }',
      description: 'rows in the shorthand take their own severity',
      message: messages.rejected('100px', 'grid'),
      severity: 'warning',
    },
  ],
});

/* Test when columns are enabled and rows are disabled */
testRule({
  config: [true, { rows: false }],
  ruleName: name,

  accept: [
    {
      code: '.class { grid-template-rows: 100px auto 1fr; }',
      description: 'rows without names',
    },
    {
      code: '.class { grid: 1fr auto / [col-start] 1fr [col-end]; }',
      description: 'grid shorthand with only its columns named',
    },
  ],

  reject: [
    {
      code: '.class { grid-template-columns: «1fr»; }',
      description: 'columns without names',
      message: messages.rejected('1fr', 'grid-template-columns'),
    },
  ],
});

/* Test when both columns and rows are disabled */
testRule({
  config: [true, { columns: false, rows: [false, { severity: 'warning' }] }],
  ruleName: name,

  accept: [
    {
      code: '.class { grid-template-columns: 1fr 2fr; }',
      description: 'columns without names',
    },
    {
      code: '.class { grid-template-rows: 100px auto; }',
      description: 'rows turned off beside a severity',
    },
    {
      code: '.class { grid: 1fr / 1fr 2fr; }',
      description: 'grid shorthand without names',
    },
  ],
});

/* An option's own severity overrides the rule's, which the other axis takes */
testRule({
  config: [
    true,
    { columns: [true, { severity: 'error' }], severity: 'warning' },
  ],
  ruleName: name,

  reject: [
    {
      code: '.class { grid: «1fr» / «2fr»; }',
      description: 'each axis of the shorthand takes its own severity',
      warnings: [
        { message: messages.rejected('1fr', 'grid'), severity: 'warning' },
        { message: messages.rejected('2fr', 'grid'), severity: 'error' },
      ],
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.class { grid-template-columns: 1fr; }',
    message: messages.rejected('1fr', 'grid-template-columns'),
  },
  ruleName: name,
  toggles: {
    columns: '.a { grid-template-columns: 1fr; }',
    rows: '.a { grid-template-rows: 1fr; }',
  },
});

testNesting({
  accept: {
    body: 'grid-template-columns: [start] 1fr [end]',
    selector: '.class',
  },
  reject: { body: 'grid-template-columns: 1fr', selector: '.class' },
  ruleName: name,
});
