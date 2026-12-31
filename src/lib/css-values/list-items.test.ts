import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getListItems } from './list-items';

function getItems(value: string) {
  return getListItems(postcss.decl({ prop: 'background', value }));
}

describe('getListItems', () => {
  it('splits at top-level commas, but not inside a function', () => {
    expect(
      getItems('url(a.png) No-Repeat, rgb(0, 0, 0) linear-gradient(red, blue)'),
    ).toEqual([
      { functions: ['url'], isUnknown: false, keywords: ['no-repeat'] },
      {
        functions: ['rgb', 'linear-gradient'],
        isUnknown: false,
        keywords: [],
      },
    ]);
  });

  it('gives a value without commas as one item', () => {
    expect(getItems('red center')).toEqual([
      { functions: [], isUnknown: false, keywords: ['red', 'center'] },
    ]);
  });

  it.each([
    ['an unquoted `url()`', 'url(a.png)', ['url']],
    ['a quoted `URL()`', 'URL("a.png")', ['url']],
    [
      'an unquoted `url()` nested in `image-set()`',
      'image-set(url(a.png) 1x)',
      ['image-set', 'url'],
    ],
  ])('names %s as a function', (_description, value, functions) => {
    expect(getItems(value)[0]?.functions).toEqual(functions);
  });

  it.each([
    ['`var()`', 'url(a.png) var(--repeat)'],
    ['`ENV()`', 'url(a.png) ENV(--repeat)'],
    ['`attr()`', 'attr(data-repeat)'],
    ['an SCSS variable', 'url(a.png) $repeat'],
    ['a Less variable', 'url(a.png) @repeat'],
    ['interpolation', 'url(a.png) #{$repeat}'],
  ])('marks %s as unknown', (_description, value) => {
    expect(getItems(value)[0]?.isUnknown).toBe(true);
  });

  it.each([
    ['a nested `var()`', 'calc(var(--a) * 1px)'],
    ['a string', '"var(--a)"'],
    ['a comment', 'red /* var(--a) */'],
    ['a hash color', '#fff'],
    ['a bracketed block', '[a] url(a.png)'],
    ['a parenthesized block', '(1px) url(a.png)'],
  ])('does not mark %s as unknown', (_description, value) => {
    expect(getItems(value)[0]?.isUnknown).toBe(false);
  });

  it('leaves out strings, numbers and comments', () => {
    expect(getItems('"url(a.png)" 1px /* red */')).toEqual([
      { functions: [], isUnknown: false, keywords: [] },
    ]);
  });

  it('gives nothing for a value that cannot be parsed', () => {
    expect(getItems('url(a.png')).toEqual([]);
  });
});
