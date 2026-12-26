import type { Pseudo } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';
import { describe, expect, it } from 'vitest';

import { enclosingPseudos } from './enclosing-pseudos';

function getEnclosingNames(css: string): string[] {
  const pseudos: Pseudo[] = [];

  parser()
    .astSync(css)
    .walkPseudos((pseudo) => {
      pseudos.push(pseudo);
    });

  const target = pseudos.find(({ value }) => value === ':focus');

  if (!target) {
    throw new TypeError('Expected the selector to have a `:focus`');
  }

  return [...enclosingPseudos(target)].map(({ value }) => value);
}

describe('enclosingPseudos', () => {
  it.each([
    [':is(:focus)', [':is']],
    [':not(.a, .b :is(.c:focus))', [':is', ':not']],
    ['::slotted(:focus)', ['::slotted']],
  ])('yields the functions around `:focus` in `%s`', (css, expected) => {
    expect(getEnclosingNames(css)).toEqual(expected);
  });

  it.each(['.a:focus', ':is(.a):focus', ':is(.a) :focus', '.a:hover:focus'])(
    'yields nothing for `%s`, where none contains it',
    (css) => {
      expect(getEnclosingNames(css)).toEqual([]);
    },
  );
});
