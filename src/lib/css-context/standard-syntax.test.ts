import type { Declaration, Parser, Root, Rule } from 'postcss';
import postcss from 'postcss';
import less from 'postcss-less';
import scss from 'postcss-scss';
import { describe, expect, it } from 'vitest';

import {
  isStandardSyntaxDeclaration,
  isStandardSyntaxRule,
} from './standard-syntax';

const parsers: Record<string, Parser<Root>> = {
  css: postcss.parse,
  less: less.parse,
  scss: scss.parse,
};

interface ParseOptions {
  css: string;
  syntax: string;
}

function parse({ css, syntax }: ParseOptions): Root {
  const parser = parsers[syntax];

  if (!parser) {
    throw new Error(`Unknown syntax "${syntax}"`);
  }

  return parser(css);
}

// The first rule, so `.mixin() { .a {} }` checks `.mixin()`
function getFirstRule(options: ParseOptions): Rule {
  const ruleNode = parse(options).nodes.find((node) => node.type === 'rule');

  if (!ruleNode) {
    throw new Error(`Expected a rule in "${options.css}"`);
  }

  return ruleNode;
}

// Throws unless exactly one declaration exists, so a test can't silently check the wrong one
function getOnlyDecl(options: ParseOptions): Declaration {
  const decls: Declaration[] = [];

  parse(options).walkDecls((decl) => {
    decls.push(decl);
  });

  const [decl] = decls;

  if (!decl || decls.length > 1) {
    throw new Error(`Expected one declaration, found ${decls.length}`);
  }

  return decl;
}

describe('isStandardSyntaxRule', () => {
  it.each([
    ['css', '.a {}'],
    ['css', '.a, .b > .c {}'],
    ['css', 'a:not(.b) {}'],
    ['css', '.a:is(.b, .c) {}'],
    ['css', '&:hover {}'],
    ['css', '[href^="https:"] {}'],
    ['scss', '.a { &:hover {} }'],
    ['scss', '.a { &.b {} }'],
    ['less', '.a {}'],
  ])('reads %s `%s` as standard', (syntax, css) => {
    expect(isStandardSyntaxRule(getFirstRule({ css, syntax }))).toBe(true);
  });

  it.each([
    ['scss', '%placeholder {}', 'a placeholder'],
    ['scss', '.icon-#{$name} {}', 'interpolation'],
    ['scss', 'font: { family: serif }', 'a nested property block'],
    ['css', '.a // note {}', 'a `//` comment'],
    ['less', '.mixin() {}', 'a mixin definition'],
    ['less', '.mixin(@size: 1rem) {}', 'a parametric mixin'],
    ['less', '.mixin(@a; @b) {}', 'a mixin with several parameters'],
    ['less', '.m() when (@mode = dark) {}', 'a guarded mixin'],
    ['less', '.m().a {}', 'a mixin followed by a selector'],
    ['less', '.@{name} {}', 'interpolation'],
    ['less', '.a:extend(.b) {}', '`:extend()`'],
    ['less', '#theme() {}', 'a map'],
    ['css', '<% if x %> .a {}', 'an ERB tag'],
  ])('reads %s `%s` as not standard, for %s', (syntax, css) => {
    expect(isStandardSyntaxRule(getFirstRule({ css, syntax }))).toBe(false);
  });

  it('checks only the rule, not where it is', () => {
    const root = less.parse('.mixin() { .a {} }');
    const ruleNodes: Rule[] = [];

    root.walkRules((ruleNode) => {
      ruleNodes.push(ruleNode);
    });

    expect(ruleNodes.map(isStandardSyntaxRule)).toEqual([false, true]);
  });
});

describe('isStandardSyntaxDeclaration', () => {
  it.each([
    ['css', '.a { color: red }'],
    ['css', '.a { --gap: 1rem }'],
    ['css', '.a { margin: -1px }'],
    ['css', '.a { width: calc(100% - 1rem) }'],
    ['css', '.a { font-family: Foo, sans-serif }'],
    ['css', '.a { background: url("//cdn.example/a.png") }'],
    ['scss', '.a { font-family: Foo, $fallback }'],
    ['scss', '.a { grid-template-columns: repeat($count, 1fr) }'],
    ['scss', '.a { width: 100px + $gap }'],
    ['scss', 'color: red'],
    ['less', '.a { width: percentage(0.5) }'],
  ])('reads %s `%s` as standard', (syntax, css) => {
    expect(isStandardSyntaxDeclaration(getOnlyDecl({ css, syntax }))).toBe(
      true,
    );
  });

  it.each([
    ['scss', '$gap: 1rem', 'a variable'],
    ['scss', '.a { $gap: 1rem }', 'a variable in a rule'],
    ['scss', '$map: (a: 1)', 'a map'],
    ['scss', 'theme.$gap: 1rem', 'a namespaced variable'],
    ['scss', '.a { #{$side}: 0 }', 'an interpolated property'],
    ['scss', '.a { margin-#{$side}: 0 }', 'a partly interpolated property'],
    ['scss', '.a { font-family: $font-stack }', 'a variable value'],
    ['scss', '.a { margin: -$gap }', 'a negated variable'],
    ['scss', '.a { width: math.div(100%, 3) }', 'a namespaced function'],
    ['scss', '.a { width: math.$pi }', 'a namespaced variable value'],
    ['scss', '.a { width: calc(100% - #{$gap}) }', 'interpolation'],
    ['scss', '.a { font: { family: serif } }', 'a nested property block'],
    ['less', '.a { @{side}: 0 }', 'an interpolated property'],
    ['less', '.a { font-family: @font-stack }', 'a variable value'],
    ['less', '.a { transform+: scale(2) }', 'a merge'],
    ['less', '.a { transform+_: scale(2) }', 'a space merge'],
    ['less', '#theme() { gap: 1rem }', 'a map'],
    ['less', '@config: { gap: 1rem }', 'a map declared as an at-rule'],
    ['css', '.a { content: "__MSG_title__" }', 'a WebExtension message'],
    ['css', '.a { color: $(brand) }', 'postcss-simple-vars interpolation'],
    ['less', '.a { &:extend(.b); }', 'a Less `&:extend()` statement'],
  ])('reads %s `%s` as not standard, for %s', (syntax, css) => {
    expect(isStandardSyntaxDeclaration(getOnlyDecl({ css, syntax }))).toBe(
      false,
    );
  });

  it('reads a declaration in a Less mixin as standard, because it is output where included', () => {
    expect(
      isStandardSyntaxDeclaration(
        getOnlyDecl({ css: '.mixin() { height: 100vh }', syntax: 'less' }),
      ),
    ).toBe(true);
  });
});
