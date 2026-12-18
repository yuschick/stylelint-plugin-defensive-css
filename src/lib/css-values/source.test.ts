import type { Declaration } from 'postcss';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getValueOffset, getValueSource } from './source';

function getDecl(css: string): Declaration {
  const { first } = postcss.parse(css);

  if (first?.type !== 'decl') {
    throw new TypeError('Expected the CSS to start with a declaration');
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
});
