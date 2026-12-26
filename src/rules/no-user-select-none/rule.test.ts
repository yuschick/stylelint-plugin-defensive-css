import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { user-select: auto; }',
      description: 'user-select: auto is acceptable',
    },
    {
      code: '.class { user-select: text; }',
      description: 'user-select: text is acceptable',
    },
    {
      code: '.class { user-select: all; }',
      description: 'user-select: all is acceptable',
    },
    {
      code: '.class { user-select: contain; }',
      description: 'user-select: contain is acceptable',
    },
    {
      code: '.class { user-select: inherit; }',
      description: 'user-select: inherit is acceptable.',
    },
    {
      code: '.class { user-select: initial; }',
      description: 'user-select: initial is acceptable',
    },
    {
      code: '.class { user-select: unset; }',
      description: 'user-select: unset is acceptable',
    },
    {
      code: '.class { user-select: revert; }',
      description: 'user-select: revert is acceptable',
    },
    {
      code: '.class { color: red; }',
      description: 'unrelated property is not checked',
    },
    {
      code: '.class { -webkit-user-select: text; }',
      description: '-webkit-user-select: text is acceptable',
    },
    {
      code: '.class { user-select: var(--select); }',
      description: 'a var() whose value is unknown',
    },
    {
      code: '.class { --user-select: none; }',
      description: 'a custom property with a similar name',
    },
    {
      code: '.class { content: "user-select: none"; }',
      description: 'the declaration inside a string',
    },
    {
      code: '.class { /* user-select: none; */ }',
      description: 'the declaration inside a comment',
    },
  ],
  reject: [
    {
      code: '.class { user-select: «none»; }',
      description: 'user-select: none is not acceptable, reported on the value',
      message: messages.rejected,
    },
    {
      code: '.class { -webkit-user-select: «none»; }',
      description: '-webkit-user-select: none is not acceptable',
      message: messages.rejected,
    },
    {
      code: '.class { -ms-user-select: «none»; }',
      description: 'the -ms- prefix of legacy Edge',
      message: messages.rejected,
    },
    {
      code: '.class { USER-SELECT: «NONE»; }',
      description: 'a property and value in uppercase',
      message: messages.rejected,
    },
    {
      code: '.class { user-select: «none» !important; }',
      description: 'an !important value, reported without the flag',
      message: messages.rejected,
    },
    {
      code: '.a { user-select: none; } .b { user-select: text; }',
      description: 'only .a is flagged — .b has acceptable value',
      message: messages.rejected,
    },
    {
      code: '@media (min-width: 768px) { .class { user-select: none; } }',
      description: 'user-select: none inside media query is still flagged',
      message: messages.rejected,
    },
    {
      code: '.parent { .child { user-select: none; } }',
      description: 'user-select: none in nested CSS is flagged.',
      message: messages.rejected,
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { ignore: ['/^\\.icon-/', '.drag-handle'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.drag-handle { user-select: none; }',
      description: 'ignored selector with exact string match',
    },
    {
      code: '.drag-handle { -webkit-user-select: none; }',
      description: 'ignored selector with vendor prefix',
    },
    {
      code: '.drag-handle { @media (pointer: coarse) { user-select: none; } }',
      description: 'an ignored selector around a condition',
    },
    {
      code: '.drag-handle { & { user-select: none; } }',
      description: 'a nested `& {}`, whose flat selector is `.drag-handle`',
    },
    {
      code: '.drag-handle, .icon-close { user-select: none; }',
      description: 'a list where every selector is ignored',
    },
    {
      code: '.drag-handle, .icon-close { & { user-select: none; } }',
      description: 'a parent list where every flat selector is ignored',
    },
    {
      code: '.icon-btn { user-select: none; }',
      description: 'selector matching regex pattern is ignored',
    },
    {
      code: '.icon-close { user-select: none; }',
      description: 'another selector matching regex pattern is ignored',
    },
  ],
  reject: [
    {
      code: '.other { user-select: none; }',
      description: 'non-ignored selector is still flagged',
      message: messages.rejected,
    },
    {
      code: '.drag-handle-wide { user-select: none; }',
      description: 'a plain string matches the whole selector, not a part',
      message: messages.rejected,
    },
    {
      code: '.btn-icon { user-select: none; }',
      description: 'selector not matching regex is still flagged',
      message: messages.rejected,
    },
    {
      code: '.parent { .drag-handle { user-select: none; } }',
      description:
        'a nested selector, compared as its flat `.parent .drag-handle`, which the plain string does not equal',
      message: messages.rejected,
    },
    {
      code: '.wrapper { .icon-btn { user-select: none; } }',
      description:
        'a nested selector, compared as its flat `.wrapper .icon-btn`, which the regex does not match',
      message: messages.rejected,
    },
    {
      code: '.drag-handle { .icon { user-select: none; } }',
      description:
        'a rule nested in an ignored selector, as the flat `.drag-handle .icon`',
      message: messages.rejected,
    },
    {
      code: '.drag-handle { &:active { user-select: none; } }',
      description: 'a nested state, as the flat `.drag-handle:active`',
      message: messages.rejected,
    },
    {
      code: '.a, .drag-handle { user-select: none; }',
      description: 'a list where one selector is not ignored',
      message: messages.rejected,
    },
  ],
});

testStandardOptions({
  ignore: '.class',
  reject: {
    code: '.class { user-select: none; }',
    message: messages.rejected,
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'user-select: auto', selector: '.class' },
  reject: { body: 'user-select: none', selector: '.class' },
  ruleName: name,
});
