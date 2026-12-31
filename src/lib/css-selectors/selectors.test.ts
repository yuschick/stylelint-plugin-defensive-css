import type { Rule } from 'postcss';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getSelectors, toSelectorText } from './selectors';

function getRuleNode(css: string): Rule {
  const { first } = postcss.parse(css);

  if (first?.type !== 'rule') {
    throw new TypeError('Expected the CSS to start with a rule');
  }

  return first;
}

function toStrings(ruleNode: Rule): string[] {
  return getSelectors(ruleNode).map((selector) => String(selector).trim());
}

describe('getSelectors', () => {
  it('gives each selector in the list', () => {
    expect(toStrings(getRuleNode('.a, .b > .c:is(.d, .e) {}'))).toEqual([
      '.a',
      '.b > .c:is(.d, .e)',
    ]);
  });

  it('indexes from the start of the rule, comments included', () => {
    const [, selector] = getSelectors(getRuleNode('.a, /* note */ .b {}'));

    expect(selector?.last.sourceIndex).toBe(15);
  });

  it.each(['.a:$(state)', '.a:focus(', '.a:'])(
    'gives nothing for `%s`, which it cannot parse',
    (selector) => {
      const ruleNode = postcss.rule({ selector });

      expect(getSelectors(ruleNode)).toEqual([]);
    },
  );

  it('parses once, and again when the selector changes', () => {
    const ruleNode = getRuleNode('.a {}');
    const selectors = getSelectors(ruleNode);

    expect(getSelectors(ruleNode)).toBe(selectors);

    ruleNode.selector = '.b';

    expect(toStrings(ruleNode)).toEqual(['.b']);
  });

  it('sees a change to a selector that had a comment', () => {
    const ruleNode = getRuleNode('.a /* note */, .b {}');

    getSelectors(ruleNode);
    ruleNode.selector = '.c';

    expect(toStrings(ruleNode)).toEqual(['.c']);
  });
});

describe('toSelectorText', () => {
  it('leaves out comments and surrounding whitespace', () => {
    const ruleNode = getRuleNode('.a, /* one */\n.b/* two */ > .c {}');

    expect(getSelectors(ruleNode).map(toSelectorText)).toEqual([
      '.a',
      '.b > .c',
    ]);
  });
});
