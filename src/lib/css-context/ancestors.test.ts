import type {
  AtRule,
  ChildNode,
  Comment,
  Declaration,
  Node,
  Root,
  Rule,
} from 'postcss';
import postcss from 'postcss';
import less from 'postcss-less';
import scss from 'postcss-scss';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { ContextNode } from './ancestors';
import { ancestors } from './ancestors';

function isAtRuleNode(node: ContextNode): node is AtRule {
  return node.type === 'atrule';
}

function isDecl(node: ChildNode): node is Declaration {
  return node.type === 'decl';
}

// A readable name for each ancestor, so a whole chain fits in one assertion
function toLabels(node: Node): string[] {
  return ancestors(node)
    .map((ancestor) => {
      if (ancestor.type === 'atrule') {
        return `@${ancestor.name}`;
      }

      return ancestor.type === 'rule' ? ancestor.selector : 'root';
    })
    .toArray();
}

interface GetOnlyOptions<Match extends ChildNode> {
  guard: (node: ChildNode) => node is Match;
  root: Root;
}

// Throws unless exactly one node matches, so a test can't silently check the wrong node
function getOnly<Match extends ChildNode>({
  guard,
  root,
}: GetOnlyOptions<Match>): Match {
  const matches: Match[] = [];

  root.walk((node) => {
    if (guard(node)) {
      matches.push(node);
    }
  });

  const [match] = matches;

  if (!match || matches.length > 1) {
    throw new Error(`Expected one matching node, found ${matches.length}`);
  }

  return match;
}

describe('ancestors', () => {
  it('yields every container from the parent outward to the root', () => {
    const root = postcss.parse(
      '@media print { .a { @supports (display: grid) { color: red } } }',
    );

    expect(toLabels(getOnly({ guard: isDecl, root }))).toEqual([
      '@supports',
      '.a',
      '@media',
      'root',
    ]);
  });

  it('starts at the parent, so a rule is not its own ancestor', () => {
    const root = postcss.parse('.a { .b { color: red } }');
    const nestedRule = getOnly({
      guard: (node): node is Rule =>
        node.type === 'rule' && node.selector === '.b',
      root,
    });

    expect(toLabels(nestedRule)).toEqual(['.a', 'root']);
  });

  it('yields nothing for a root', () => {
    expect(toLabels(postcss.parse('a { color: red }'))).toEqual([]);
  });

  it('yields nothing for a detached node', () => {
    expect(toLabels(postcss.decl({ prop: 'color', value: 'red' }))).toEqual([]);
  });

  it('accepts any node, including comments', () => {
    const root = postcss.parse('.a { /* note */ }');
    const comment = getOnly({
      guard: (node): node is Comment => node.type === 'comment',
      root,
    });

    expect(toLabels(comment)).toEqual(['.a', 'root']);
  });

  it('stops at its own root in a document with several roots', () => {
    const firstRoot = postcss.parse('.first { color: red }');
    const secondRoot = postcss.parse('.second { color: blue }');
    const document = postcss.document();

    document.append(firstRoot, secondRoot);

    const decl = getOnly({ guard: isDecl, root: secondRoot });

    expect(toLabels(decl)).toEqual(['.second', 'root']);
    expect(ancestors(decl).toArray().at(-1)).toBe(secondRoot);
  });

  it('finds the closest match first', () => {
    const root = postcss.parse(
      '@media screen { @media (hover: hover) { a { color: red } } }',
    );

    const closestAtRule = ancestors(getOnly({ guard: isDecl, root })).find(
      isAtRuleNode,
    );

    expect(closestAtRule?.params).toBe('(hover: hover)');
  });

  it('stops walking once a search has its answer', () => {
    const root = postcss.parse('@media print { .a { color: red } }');
    const decl = getOnly({ guard: isDecl, root });

    // Reading past the answer would throw, so this proves the walk stopped
    Object.defineProperty(decl.parent, 'parent', {
      get() {
        throw new Error('Walked past the answer');
      },
    });

    expect(ancestors(decl).some((ancestor) => ancestor.type === 'rule')).toBe(
      true,
    );
  });

  it('walks SCSS blocks as ordinary at-rules', () => {
    const root = scss.parse('.a { @include breakpoint { color: red } }');

    expect(toLabels(getOnly({ guard: isDecl, root }))).toEqual([
      '@include',
      '.a',
      'root',
    ]);
  });

  it('walks Less trees, where a mixin call is a statement with no children', () => {
    const root = less.parse('.a { .mixin(); @media @phone { color: red } }');
    const mixinCall = getOnly({
      guard: (node): node is AtRule =>
        node.type === 'atrule' && node.name === 'mixin',
      root,
    });

    expect(toLabels(getOnly({ guard: isDecl, root }))).toEqual([
      '@media',
      '.a',
      'root',
    ]);
    expect(toLabels(mixinCall)).toEqual(['.a', 'root']);
  });

  it('narrows through iterator helpers without a cast', () => {
    const root = postcss.parse('@media print { a { color: red } }');
    const decl = getOnly({ guard: isDecl, root });

    expectTypeOf(ancestors(decl).find(isAtRuleNode)).toEqualTypeOf<
      AtRule | undefined
    >();
    expectTypeOf(ancestors(decl).filter(isAtRuleNode).toArray()).toEqualTypeOf<
      AtRule[]
    >();
  });
});
