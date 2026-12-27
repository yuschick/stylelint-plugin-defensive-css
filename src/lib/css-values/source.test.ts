import type { AtRule, Declaration } from 'postcss';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getValueEnd, getValueOffset, getValueSource } from './source';

function getDecl(css: string): Declaration {
  const { first } = postcss.parse(css);

  if (first?.type !== 'decl') {
    throw new TypeError('Expected the CSS to start with a declaration');
  }

  return first;
}

function getAtRule(css: string): AtRule {
  const { first } = postcss.parse(css);

  if (first?.type !== 'atrule') {
    throw new TypeError('Expected the CSS to start with an at-rule');
  }

  return first;
}

describe('getValueSource', () => {
  it('keeps comments', () => {
    expect(getValueSource(getDecl('width: 1px /* one */ 2px'))).toBe(
      '1px /* one */ 2px',
    );
  });

  it('sees a change to a value that had a comment', () => {
    const decl = getDecl('width: 1px /* one */ 2px');

    decl.value = '3px';

    expect(getValueSource(decl)).toBe('3px');
  });

  it('gives the params of an at-rule, until they change', () => {
    const atRule = getAtRule('@media (width > 1px /* one */) {}');

    expect(getValueSource(atRule)).toBe('(width > 1px /* one */)');

    atRule.params = 'print';

    expect(getValueSource(atRule)).toBe('print');
  });
});

describe('getValueOffset', () => {
  it.each(['width: 1px', 'width:1px', 'WIDTH /* a */ :\n  1px'])(
    'finds where the value starts in `%s`',
    (css) => {
      const decl = getDecl(css);

      expect(decl.toString().slice(getValueOffset(decl))).toBe('1px');
    },
  );

  it('finds it in a declaration another plugin created', () => {
    const decl = postcss.decl({ prop: 'width', value: '1px' });

    expect(decl.toString().slice(getValueOffset(decl))).toBe('1px');
  });

  it.each(['@media print {}', '@media(print) {}', '@MEDIA  /* a */ print {}'])(
    'finds where the params start in `%s`',
    (css) => {
      const atRule = getAtRule(css);

      expect(atRule.toString().slice(getValueOffset(atRule))).toBe(
        `${getValueSource(atRule)} {}`,
      );
    },
  );

  it('finds it in an at-rule another plugin created', () => {
    const atRule = postcss.atRule({ name: 'media', params: 'print' });

    expect(atRule.toString().slice(getValueOffset(atRule))).toBe('print');
  });
});

describe('getValueEnd', () => {
  it.each([
    'width: 1px !important',
    'width: 1px /* one */ 2px',
    '@media print {}',
  ])('finds where the value ends in `%s`', (css) => {
    const node = css.startsWith('@') ? getAtRule(css) : getDecl(css);

    expect(node.toString().slice(0, getValueEnd(node))).toBe(
      css.replace(/ !important| \{\}/, ''),
    );
  });
});
