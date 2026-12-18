import type { ChildNode, Declaration } from 'postcss';
import postcss from 'postcss';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { followingSiblings } from './siblings';

// A readable name for each sibling, so a whole run fits in one assertion
function toLabels(siblings: Iterable<ChildNode>): string[] {
  return [...siblings].map((sibling) => {
    switch (sibling.type) {
      case 'atrule': {
        return `@${sibling.name}`;
      }
      case 'comment': {
        return 'comment';
      }
      case 'decl': {
        return sibling.prop;
      }
      case 'rule': {
        return sibling.selector;
      }
    }
  });
}

function getFirstDecl(css: string): Declaration {
  const ruleNode = postcss.parse(css).first;
  const decl = ruleNode?.type === 'rule' ? ruleNode.first : undefined;

  if (decl?.type !== 'decl') {
    throw new Error('Expected a declaration first in the first rule');
  }

  return decl;
}

describe('followingSiblings', () => {
  it('yields every later node in the parent, nearest first', () => {
    const decl = getFirstDecl(
      '.a { color: red; /* note */ @media print { color: blue } .b {} gap: 0 }',
    );

    expect(toLabels(followingSiblings(decl))).toEqual([
      'comment',
      '@media',
      '.b',
      'gap',
    ]);
  });

  it('does not include the node itself or earlier siblings', () => {
    const root = postcss.parse('.a {} .b {} .c {}');
    const middle = root.nodes[1];

    if (!middle) {
      throw new Error('Expected three rules');
    }

    expect(toLabels(followingSiblings(middle))).toEqual(['.c']);
  });

  it('does not descend into a sibling', () => {
    const decl = getFirstDecl('.a { color: red; .b { gap: 0 } }');

    expect(toLabels(followingSiblings(decl))).toEqual(['.b']);
  });

  it('yields nothing for the last node, a root or a detached node', () => {
    expect(
      toLabels(followingSiblings(getFirstDecl('.a { color: red }'))),
    ).toEqual([]);
    expect(toLabels(followingSiblings(postcss.parse('.a {}')))).toEqual([]);
    expect(
      toLabels(
        followingSiblings(postcss.decl({ prop: 'color', value: 'red' })),
      ),
    ).toEqual([]);
  });

  it('stops walking once a search has its answer', () => {
    const decl = getFirstDecl('.a { color: red; gap: 0; margin: 0 }');
    const gap = decl.next();

    if (!gap) {
      throw new Error('Expected a second declaration');
    }

    // Reading past the answer would throw, so this proves the walk stopped
    Object.defineProperty(gap, 'next', {
      value: () => {
        throw new Error('Walked past the answer');
      },
    });

    expect(
      followingSiblings(decl).some(
        (sibling) => sibling.type === 'decl' && sibling.prop === 'gap',
      ),
    ).toBe(true);
  });

  it('narrows through iterator helpers without a cast', () => {
    const decl = getFirstDecl('.a { color: red; gap: 0 }');

    expectTypeOf(
      followingSiblings(decl).find(
        (sibling): sibling is Declaration => sibling.type === 'decl',
      ),
    ).toEqualTypeOf<Declaration | undefined>();
  });
});
