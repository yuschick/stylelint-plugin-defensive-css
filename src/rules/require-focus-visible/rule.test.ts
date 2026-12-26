import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.btn:focus-visible { outline: 2px solid blue; }',
      description: 'using :focus-visible',
    },
    {
      code: '.btn:focus-visible:hover { outline: 2px solid blue; }',
      description: 'using :focus-visible with other pseudo-classes',
    },
    {
      code: '.modal:focus-within { border: 1px solid blue; }',
      description: 'using :focus-within (acceptable alternative)',
    },
    {
      code: '.btn { color: black; }',
      description: 'no focus pseudo-class',
    },
    {
      code: '.btn:hover { color: blue; }',
      description: 'other pseudo-classes without focus',
    },
    {
      code: '.input:not(:focus) { border: 1px solid gray; }',
      description: ':focus inside :not() (intentional exclusion)',
    },
    {
      code: ':not(:focus):not(:focus-visible) { outline: none; }',
      description: 'multiple :not() with focus pseudo-classes',
    },
    {
      code: '.btn:focus-visible, .link:focus-visible { outline: 2px solid blue; }',
      description: 'grouped selectors with :focus-visible',
    },
    {
      code: '.focus-trap { display: block; }',
      description: 'class name contains "focus" but no pseudo-class',
    },
    {
      code: '[data-focus="true"] { outline: 2px solid blue; }',
      description: 'attribute selector with focus',
    },
    {
      code: '.btn::before:focus-visible { content: ""; }',
      description: ':focus-visible with pseudo-element',
    },
    {
      code: `
        .parent {
          .child:focus-visible {
            outline: 2px solid blue;
          }
        }
      `,
      description: 'nested selector with :focus-visible',
    },
  ],
  reject: [
    {
      code: '.btn:focus { outline: 2px solid blue; }',
      description: 'using :focus instead of :focus-visible',
      message: messages.rejected('.btn:focus'),
    },
    {
      code: 'button:focus { outline: none; }',
      description: 'removing outline with :focus',
      message: messages.rejected('button:focus'),
    },
    {
      code: '.input:focus:hover { border-color: blue; }',
      description: ':focus with other pseudo-classes',
      message: messages.rejected('.input:focus:hover'),
    },
    {
      code: '.input:hover:focus { border-color: blue; }',
      description: ':focus with other pseudo-classes',
      message: messages.rejected('.input:hover:focus'),
    },
    {
      code: 'a:link:focus { color: red; }',
      description: ':focus with :link pseudo-class',
      message: messages.rejected('a:link:focus'),
    },
    {
      code: '.btn:focus, .link:focus { outline: 2px solid blue; }',
      description: 'grouped selectors with :focus',
      warnings: [
        { message: messages.rejected('.btn:focus') },
        { message: messages.rejected('.link:focus') },
      ],
    },
    {
      code: '.btn::before:focus { content: ""; }',
      description: ':focus with pseudo-element',
      message: messages.rejected('.btn::before:focus'),
    },
    {
      code: `
        .parent {
          .child:focus {
            outline: 2px solid blue;
          }
        }
      `,
      description: 'nested selector with :focus, named by its flat selector',
      message: messages.rejected('.parent .child:focus'),
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.btn:focus:not(:focus-visible) { outline: none; }',
      description: 'the fallback that removes a focus style',
    },
    {
      code: '.btn:NOT(:FOCUS-VISIBLE):FOCUS { outline: none; }',
      description: 'the fallback in the other order and in uppercase',
    },
    {
      code: '.btn:focus:not(:hover, :focus-visible) { outline: none; }',
      description: 'the fallback with another exclusion',
    },
    {
      code: '.btn:is(:focus, :hover):not(:focus-visible) { outline: none; }',
      description: 'the fallback split across :is()',
    },
    {
      code: '.btn:NOT(:FOCUS) { color: gray; }',
      description: 'uppercase :not()',
    },
    {
      code: '.btn:not(:is(:hover, :focus)) { color: gray; }',
      description: ':focus nested deeper inside :not()',
    },
    {
      code: '.btn:focus:$(state) { color: red; }',
      description: 'a selector that cannot be parsed',
    },
    {
      code: '.btn:not(:focus-visible) { &:focus { outline: none; } }',
      description:
        'the fallback split across nesting, as in the flat `.btn:not(:focus-visible):focus`',
    },
    {
      code: '[data-state=":focus"] { color: red; }',
      description: ':focus inside an attribute value',
    },
    {
      code: '.btn /* :focus */ { color: red; }',
      description: ':focus inside a comment',
    },
  ],
  reject: [
    {
      code: 'a:focus, b:focus-visible { color: red; }',
      column: 2,
      description: ':focus-visible in another selector of the list',
      endColumn: 8,
      endLine: 1,
      line: 1,
      message: messages.rejected('a:focus'),
    },
    {
      code: 'a:not(:focus) b:focus { color: red; }',
      column: 16,
      description: ':not(:focus) on a different element',
      endColumn: 22,
      endLine: 1,
      line: 1,
      message: messages.rejected('a:not(:focus) b:focus'),
    },
    {
      code: '.form:focus-within .input:focus { color: red; }',
      description: ':focus-within on a different element',
      message: messages.rejected('.form:focus-within .input:focus'),
    },
    {
      code: '.a:focus > .b:not(:focus-visible) { color: red; }',
      description: ':focus-visible on a different element',
      message: messages.rejected('.a:focus > .b:not(:focus-visible)'),
    },
    {
      code: '.card:has(:focus):not(:focus-visible) { color: red; }',
      description: ':has() tests a different element',
      message: messages.rejected('.card:has(:focus):not(:focus-visible)'),
    },
    {
      code: '.a:is(:focus .b):not(:focus-visible) { color: red; }',
      description: ':focus on an ancestor inside :is()',
      message: messages.rejected('.a:is(:focus .b):not(:focus-visible)'),
    },
    {
      code: '.a:focus:not(.b:focus-visible) { color: red; }',
      description: 'a :not() that excludes more than :focus-visible',
      message: messages.rejected('.a:focus:not(.b:focus-visible)'),
    },
    {
      code: '.btn:FOCUS { color: red; }',
      description: 'uppercase :focus',
      message: messages.rejected('.btn:FOCUS'),
    },
    {
      code: '.btn:is(:hover, :focus) { color: red; }',
      description: ':focus inside :is()',
      message: messages.rejected('.btn:is(:hover, :focus)'),
    },
    {
      code: '.btn:not(:not(:focus)) { color: red; }',
      description: ':focus negated twice',
      message: messages.rejected('.btn:not(:not(:focus))'),
    },
    {
      code: '.btn:focus>.icon { color: red; }',
      description: ':focus followed directly by a combinator',
      message: messages.rejected('.btn:focus>.icon'),
    },
    {
      code: '.a:focus .b:focus { color: red; }',
      description: ':focus on two elements of one selector',
      warnings: [
        { column: 3, message: messages.rejected('.a:focus .b:focus') },
        { column: 12, message: messages.rejected('.a:focus .b:focus') },
      ],
    },
    {
      code: '.btn«:focus» { &:not(:focus-visible) { outline: none; } }',
      description:
        'a parent with its own :focus, reported as the flat `.btn:focus` is, while the nested rule completes the fallback',
      message: messages.rejected('.btn:focus'),
    },
    {
      code: '.a { &«:focus» { color: red; } }',
      description: 'a nested :focus, named by its flat selector',
      message: messages.rejected('.a:focus'),
    },
    {
      code: '.p, .q { & .b:focus { color: red; } }',
      description:
        'a parent list, reported for each flat selector, as in `.p .b:focus, .q .b:focus`',
      warnings: [
        {
          column: 14,
          endColumn: 20,
          message: messages.rejected('.p .b:focus'),
        },
        {
          column: 14,
          endColumn: 20,
          message: messages.rejected('.q .b:focus'),
        },
      ],
    },
    {
      code: '.p:not(:focus-visible), .q { &«:focus» { color: red; } }',
      description:
        'a parent list where only one parent completes the fallback, as in `.p:not(:focus-visible):focus, .q:focus`',
      message: messages.rejected('.q:focus'),
    },
    {
      code: '.card { &__link«:focus» { color: red; } }',
      description: 'a parent only a preprocessor can resolve, named as written',
      message: messages.rejected('&__link:focus'),
    },
    {
      code: '.a, /* :focus */\n.b:focus { color: red; }',
      column: 3,
      description: 'a comment before the problem',
      endColumn: 9,
      endLine: 2,
      line: 2,
      message: messages.rejected('.b:focus'),
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.btn:focus { outline: 2px solid blue; }',
    message: messages.rejected('.btn:focus'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'outline: 2px solid blue', selector: '.btn:focus-visible' },
  reject: { body: 'outline: 2px solid blue', selector: '.btn:focus' },
  ruleName: name,
});
