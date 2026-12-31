import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { findListStyleType } from './list-style';
import { getValueSource } from './source';

// The type's keyword and the text its range covers
function getType({ prop, value }: { prop: string; value: string }) {
  const decl = postcss.decl({ prop, value });
  const type = findListStyleType(decl);

  return (
    type && {
      keyword: type.keyword,
      text: getValueSource(decl).slice(type.start, type.end),
    }
  );
}

describe('findListStyleType', () => {
  it.each([
    ['none', 'none'],
    ['NONE', 'none'],
    ['disc', 'disc'],
  ])('gives the keyword of `list-style-type: %s`', (value, keyword) => {
    expect(getType({ prop: 'list-style-type', value })).toEqual({
      keyword,
      text: value,
    });
  });

  it.each([['"-"'], ['symbols(cyclic "*")']])(
    'gives a type without a keyword for `list-style-type: %s`',
    (value) => {
      expect(getType({ prop: 'LIST-STYLE-TYPE', value })).toEqual({
        keyword: undefined,
        text: value,
      });
    },
  );

  it.each([['var(--type)'], ['$type'], ['@type'], ['none disc'], ['(']])(
    'gives nothing for `list-style-type: %s`',
    (value) => {
      expect(getType({ prop: 'list-style-type', value })).toBeUndefined();
    },
  );

  it.each([
    ['none', 'none', 'none'],
    ['inside none', 'none', 'none'],
    ['none none', 'none', 'none'],
    ['url(a.png) none', 'none', 'none'],
    ['url("a.png") NONE', 'none', 'NONE'],
    ['linear-gradient(red, blue) none', 'none', 'none'],
    ['none disc', 'disc', 'disc'],
    ['square none', 'square', 'square'],
    ['none inside "-"', undefined, '"-"'],
    ['symbols(cyclic "*") none', undefined, 'symbols(cyclic "*")'],
    ['inherit', 'inherit', 'inherit'],
  ])('gives the type of `list-style: %s`', (value, keyword, text) => {
    expect(getType({ prop: 'list-style', value })).toEqual({ keyword, text });
  });

  it.each([
    ['inside'],
    ['url(a.png)'],
    ['url(a.png) outside'],
    ['var(--marker) none'],
    ['env(--marker) none'],
    ['$marker none'],
  ])('gives nothing for `list-style: %s`', (value) => {
    expect(getType({ prop: 'list-style', value })).toBeUndefined();
  });

  it('measures from the value as written, comments included', () => {
    const decl = postcss.decl({ prop: 'list-style', value: 'inside none' });
    decl.raws.value = { raw: '/* a */ inside none', value: 'inside none' };

    const type = findListStyleType(decl);

    expect(type && getValueSource(decl).slice(type.start, type.end)).toBe(
      'none',
    );
  });
});
