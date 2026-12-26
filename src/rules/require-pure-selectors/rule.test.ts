import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';

import { requirePureSelectorsPlugin } from './index';
import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { color: red; }',
      description: 'class selector',
    },
    {
      code: '.nav-item .link { color: red; }',
      description: 'chained class selectors',
    },
    {
      code: '.button { color: red; &[aria-disabled="true"] { color: blue; } }',
      description: 'attribute selector nested within class selector',
    },
    {
      code: '#header { color: red; }',
      description: 'ID selector',
    },
    {
      code: '.button[disabled] { color: red; }',
      description: 'classname with attribute selector',
    },
    {
      code: '.card .button { color: red; }',
      description: 'chained class selectors',
    },
    {
      code: '.card button { color: red; }',
      description: 'mixed class and tag selector in loose mode',
    },
    {
      code: '.btn:hover { color: blue; }',
      description: 'class with pseudo-class',
    },
    {
      code: '.card::before { color: blue; }',
      description: 'class with pseudo-element',
    },
    {
      code: ':root{ color: blue; }',
      description: 'root pseudo-class',
    },
    {
      code: '.btn:not(.is-disabled) { cursor: pointer; }',
      description: 'complex pseudo-class on class',
    },
    {
      code: '.input-group > .input-field { width: 100%; }',
      description: 'child combinator with pure selectors',
    },
    {
      code: '::selection { background: yellow; }',
      description: 'standalone pseudo-element (usually global)',
    },
    {
      code: '.card { .btn { background: yellow; } }',
      description: 'nested class selectors',
    },
    {
      code: '.link[target="_blank"] { color: blue; }',
      description:
        'class with attribute (should pass because it is attached to a class)',
    },
    {
      code: '.input-field[aria-invalid="true"] { border-color: red; }',
      description: 'class with state attribute',
    },
    {
      code: ':where(.btn, #cta) { color: red; }',
      description: 'pseudo-class wrapper containing pure selectors',
    },
    {
      code: '.item:is(.active, .disabled) { color: red; }',
      description: 'is() with pure selector branches',
    },
    {
      code: '.item:not(.disabled) { color: red; }',
      description: 'not() with pure selector branch',
    },
    {
      code: '.button { &.active { color: red; } }',
      description: 'nesting modifier with class within pure parent',
    },
    {
      code: ".button { &:not([aria-disabled='true'], [aria-busy='true']):hover { --button-color-surface: var(--button-color-surface-hover); } }",
      description: 'nested :not() with attribute selectors inside pure parent',
    },
    {
      code: '.card { &:hover { color: red; } }',
      description: 'nesting pseudo-class within pure parent',
    },
    {
      code: '.card { & button { color: red; } }',
      description: 'nesting with element descendant within pure parent',
    },
    {
      code: '#header { &.highlighted { color: red; } }',
      description: 'nesting modifier with class within pure ID parent',
    },
    {
      code: '.nav { & > .link { color: red; } }',
      description: 'nesting with child combinator within pure parent',
    },
    {
      code: '@keyframes { to { color: red; } }',
      description: 'keyframes rule with to',
    },
    {
      code: '@keyframes { 100% { color: red; } }',
      description: 'keyframes rule with percentage',
    },
    {
      code: '@-webkit-keyframes spin { from { opacity: 0; } to { opacity: 1; } }',
      description: 'keyframes in a vendor-prefixed @keyframes',
    },
    {
      code: '@-moz-keyframes spin { from { opacity: 0; } }',
      description: 'keyframes in @-moz-keyframes',
    },
    {
      code: '@KEYFRAMES spin { from { opacity: 0; } to { opacity: 1; } }',
      description: 'keyframes in an uppercase @KEYFRAMES',
    },
    {
      code: '@layer motion { @keyframes spin { from { opacity: 0; } } }',
      description: 'keyframes in @keyframes inside a layer',
    },
  ],

  reject: [
    {
      code: 'div { color: red; }',
      description: 'a generic div selector only',
      message: messages.rejected('div'),
    },
    {
      code: 'ul > li { color: red; }',
      description: 'a list item with a child selector',
      message: messages.rejected('ul > li'),
    },
    {
      code: 'input { color: red; }',
      description: 'an input element selector',
      message: messages.rejected('input'),
    },
    {
      code: '[aria-disabled="true"] { color: red; }',
      description: 'an attribute selector',
      message: messages.rejected('[aria-disabled="true"]'),
    },
    {
      code: 'button:active { color: red; }',
      description: 'a button with a pseudo-class',
      message: messages.rejected('button:active'),
    },
    {
      code: '* { box-sizing: border-box; }',
      description: 'universal selector',
      message: messages.rejected('*'),
    },
    {
      code: '@media (min-width: 768px) { div { display: flex; } }',
      description: 'tag selector inside media query',
      message: messages.rejected('div'),
    },
    {
      code: 'header nav ul li a { text-decoration: none; }',
      description: 'deeply nested tag selectors',
      message: messages.rejected('header nav ul li a'),
    },
    {
      code: 'input[type="checkbox"] + label { display: inline; }',
      description: 'mixed tags and attributes',
      message: messages.rejected('input[type="checkbox"] + label'),
    },
    {
      code: ':where(button) { color: red; }',
      description: 'pseudo-class wrapper containing only a tag selector',
      message: messages.rejected(':where(button)'),
    },
    {
      code: '.btn, button { color: red; }',
      description: 'selector list with one impure selector',
      message: messages.rejected('button'),
    },
    {
      code: 'button { &.active { color: red; } }',
      description: 'impure element parent with nesting class modifier',
      message: messages.rejected('button'),
    },
    {
      code: 'div { &:hover { color: red; } }',
      description: 'impure element parent with nesting pseudo-class',
      message: messages.rejected('div'),
    },
  ],
});

testRule({
  config: [true, { ignoreAttributeModifiers: true }],
  ruleName: name,

  accept: [
    {
      code: 'button[disabled] { color: red; }',
      description: 'button with attribute selector ',
    },
    {
      code: 'BUTTON[disabled] { color: red; }',
      description: 'an uppercase element with an attribute modifier',
    },
  ],
  reject: [
    {
      code: '«*»[hidden] { display: none }',
      description:
        '`*[hidden]` is a global attribute selector, like `[hidden]`',
      message: messages.rejected('*[hidden]'),
    },
    {
      code: '«button» { color: red; &[aria-disabled="true"] { color: blue; } }',
      description:
        'the element is reported, as in the flat `button {} button[aria-disabled] {}`, while its nested modifier is allowed',
      message: messages.rejected('button'),
    },
    {
      code: '[hidden] { display: none }',
      description: 'a global attribute selector',
      message: messages.rejected('[hidden]'),
    },
  ],
});

testRule({
  config: [true, { ignoreElements: ['button'] }],
  ruleName: name,

  accept: [
    {
      code: 'button { color: red; }',
      description: 'button element selector',
    },
    {
      code: 'button:hover { color: blue; }',
      description: 'button element with pseudo-class',
    },
    {
      code: 'button[type=reset] { color: red; }',
      description: 'button element with attribute selector',
    },
    {
      code: 'BUTTON { color: red; }',
      description: 'an element name in any letter case, as HTML matches it',
    },
  ],
  reject: [
    {
      code: '«a» { color: red; }',
      description: 'an element not in the list',
      message: messages.rejected('a'),
    },
  ],
});

testRule({
  config: [true, { ignoreElements: ['*'] }],
  ruleName: name,

  accept: [
    {
      code: '* { box-sizing: border-box; }',
      description: 'universal selector ignored through ignoreElements',
    },
  ],
  reject: [
    {
      code: 'section { display: block; }',
      description: 'non-ignored element selectors are still rejected',
      message: messages.rejected('section'),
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
      code: '.card { button:active { color: red; } }',
      description: 'a nested element, like .card button:active',
    },
    {
      code: '.card { [hidden] { display: none; } }',
      description: 'a nested attribute, like .card [hidden]',
    },
    {
      code: '.card { > span { color: red; } }',
      description: 'a nested element after a combinator',
    },
    {
      code: '.card { @media print { ul { li { color: red; } } } }',
      description: 'elements nested at several depths, through @media',
    },
    {
      code: '.page { div { .card & { color: red; } } }',
      description: 'a nested selector that puts & last',
    },
    {
      code: '@scope (.card) { div { color: red; } }',
      description: 'an element limited by its scoping root',
    },
    {
      code: '@include dark { div { color: red; } }',
      description: 'an at-rule that may add a parent',
    },
    {
      code: '.card { @nest div & { color: red; } }',
      description: 'legacy @nest',
    },
    {
      code: '.card { &__title { span { color: red; } } }',
      description: 'a parent only a preprocessor can resolve',
    },
    {
      code: '%placeholder { color: red; }',
      description: 'an SCSS placeholder',
    },
  ],
  reject: [
    {
      code: 'div { span { color: red; } }',
      description: 'an element nested in an element, each on its own',
      warnings: [
        { message: messages.rejected('div') },
        { message: messages.rejected('span') },
      ],
    },
    {
      code: '.a, div { span { color: red; } }',
      description: 'a parent list where one parent is impure',
      warnings: [
        { message: messages.rejected('div') },
        { message: messages.rejected('span') },
      ],
    },
    {
      code: '@media print { @layer base { div { color: red; } } }',
      description: 'at-rules that add no parent',
      message: messages.rejected('div'),
    },
    {
      code: 'ul, .a, * + p { color: red; }',
      description: 'every impure selector in a list',
      warnings: [
        { column: 1, endColumn: 3, message: messages.rejected('ul') },
        { column: 9, endColumn: 10, message: messages.rejected('* + p') },
      ],
    },
    {
      code: 'p p { p { color: red; } }',
      description: 'the element itself, not an earlier match of its name',
      warnings: [
        { column: 1, message: messages.rejected('p p') },
        { column: 7, message: messages.rejected('p') },
      ],
    },
  ],
});

describe('removed options', () => {
  it.each(['strict', 'ignoreAttributeSelectors'])(
    'rejects `%s`',
    async (option) => {
      const { results } = await stylelint.lint({
        code: 'div { color: red; }',
        config: {
          plugins: [requirePureSelectorsPlugin],
          rules: { [name]: [true, { [option]: true }] },
        },
      });

      expect(
        results.flatMap(({ invalidOptionWarnings }) =>
          invalidOptionWarnings.map(({ text }) => text),
        ),
      ).toEqual([`Invalid option name "${option}" for rule "${name}"`]);
    },
  );
});

/* A single element, without a list */
testRule({
  config: [true, { ignoreElements: 'body' }],
  ruleName: name,

  accept: [
    {
      code: 'body { color: red; }',
      description: 'the one ignored element',
    },
  ],

  reject: [
    {
      code: 'b { color: red; }',
      description: 'an element whose name is only part of the ignored one',
      message: messages.rejected('b'),
    },
  ],
});

testStandardOptions({
  invalidOptions: [
    { ignoreAttributeModifiers: [false] },
    { ignoreAttributeModifiers: [true, false] },
    { ignoreElements: [['div']] },
  ],
  reject: {
    code: 'div { color: red; }',
    message: messages.rejected('div'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'color: red', selector: '.class' },
  reject: { body: 'color: red', selector: 'div' },
  ruleName: name,
});
