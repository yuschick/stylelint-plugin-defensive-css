/**
 * Syntax only a preprocessor or template can resolve, such as SCSS and Less.
 *
 * Ported from Stylelint's `isStandardSyntax*` utilities, which its docs ask
 * plugins to copy rather than import, because they aren't public API.
 * https://stylelint.io/developer-guide/plugins/
 * https://github.com/stylelint/stylelint/tree/main/lib/utils (MIT)
 */

import type { Declaration, Rule } from 'postcss';

import { ancestors } from './ancestors';

/**
 * Interpolation: Less `@{name}`, SCSS `#{$name}`, a template literal or
 * HTML-like template `{name}`, and postcss-simple-vars `$(name)`. Not an empty
 * `{}` or an unclosed `#{`.
 */
const interpolationPattern = /@\{.+?\}|#\{.+?\}|\{.+?\}|\$\(.+?\)/s;

/**
 * An SCSS namespace member, such as `math.$pi` or `math.div(1, 2)`, but not a
 * plain function such as `calc(1px)` or a number such as `0.5`
 */
const scssNamespacePattern = /^.+\.(?:\$|[-\w]+\()/;

/** A WebExtension message, such as `__MSG_name__`, but not `__MSG__` */
const webExtensionMessagePattern = /__MSG_\S+__/;

/** Less `:extend(.a)` or `:extend`, but not `:is(.a)` */
const lessExtendPattern = /:extend(?:\(.*?\))?/;

/**
 * A Less mixin followed by more selector, such as `.m().a` or `.m(@a)[b]`,
 * but not `.a:is(.b)`, whose parentheses don't follow a class
 */
const lessMixinWithSuffixPattern = /\.[\w-]+\(.*\).+/;

/** A Less parametric mixin, such as `.m(@size: 1rem)`, but not `.m(1rem)` */
const lessParametricMixinPattern = /\(@.*\)$/;

/**
 * Whether `ruleNode` is a rule CSS itself would read. It isn't when its
 * selector is an SCSS `%placeholder`, a Less mixin such as `.mixin()`, a Less
 * guard or `:extend()`, an SCSS nested property block such as `font:`, or
 * uses interpolation such as `.#{$name}`. Its children aren't checked, so
 * `.mixin() { .a {} }` is not standard, but `.a` is.
 *
 * @example
 * if (!isStandardSyntaxRule(ruleNode)) {
 *   return;
 * }
 */
export function isStandardSyntaxRule(ruleNode: Rule): boolean {
  // `postcss-less` marks a rule written as `&:extend(.a);`
  if ('extend' in ruleNode && ruleNode.extend === true) {
    return false;
  }

  return isStandardSyntaxSelector(ruleNode.selector);
}

/**
 * Whether `decl` is a declaration CSS itself would read: its property and its
 * value are standard, and it isn't inside a Less map or an SCSS nested
 * property block. Stylelint checks these three with separate utilities, and
 * its declaration rules call all three, as this does.
 *
 * It isn't standard for an SCSS or Less variable such as `$gap: 1rem`, an
 * interpolated property such as `#{$side}: 0`, a Less merge such as
 * `transform+: scale(2)`, or a value that starts with a variable or uses
 * interpolation, such as `$size` or `calc(100% - #{$gap})`. A variable later
 * in a value, such as `Foo, $fallback`, is left for the rule to judge.
 *
 * @example
 * root.walkDecls((decl) => {
 *   if (!isStandardSyntaxDeclaration(decl)) {
 *     return;
 *   }
 * });
 */
export function isStandardSyntaxDeclaration(decl: Declaration): boolean {
  return (
    isStandardSyntaxProperty(decl.prop) &&
    isStandardSyntaxValue(decl.value) &&
    !isLessExtend(decl) &&
    !isInNonStandardBlock(decl)
  );
}

function isStandardSyntaxSelector(selector: string): boolean {
  return !(
    interpolationPattern.test(selector) ||
    // SCSS placeholder, such as `%button`
    selector.startsWith('%') ||
    // SCSS nested property block, such as `font: { … }`
    selector.endsWith(':') ||
    lessExtendPattern.test(selector) ||
    lessMixinWithSuffixPattern.test(selector) ||
    // A Less mixin definition, such as `.mixin()` or `.m() when (@a)`
    (selector.endsWith(')') && !selector.includes(':')) ||
    lessParametricMixinPattern.test(selector) ||
    // ERB template tags
    selector.includes('<%') ||
    selector.includes('%>') ||
    // A `//` comment, which only SCSS and Less allow
    selector.includes('//')
  );
}

function isStandardSyntaxProperty(prop: string): boolean {
  return !(
    isScssVariable(prop) ||
    // A Less variable, such as `@gap`, or interpolation, such as `@{side}`
    prop.startsWith('@') ||
    // A Less merge, such as `transform+` or `transform+_`
    prop.endsWith('+') ||
    prop.endsWith('+_') ||
    interpolationPattern.test(prop)
  );
}

function isStandardSyntaxValue(value: string): boolean {
  // An operator before a variable, such as `-$gap`
  const unsignedValue = /^[-+*/]/.test(value) ? value.slice(1) : value;

  return !(
    // An SCSS variable, or a styled-components interpolation `${…}`
    unsignedValue.startsWith('$') ||
    scssNamespacePattern.test(value) ||
    // A Less variable, such as `@size`
    unsignedValue.startsWith('@') ||
    interpolationPattern.test(unsignedValue) ||
    webExtensionMessagePattern.test(value)
  );
}

/**
 * Whether `prop` declares an SCSS variable, list or map, such as `$gap`, or
 * one in a namespace, such as `theme.$gap`, which is never output as CSS. It
 * isn't for a custom property such as `--gap`.
 */
export function isScssVariable(prop: string): boolean {
  return prop.startsWith('$') || prop.includes('.$');
}

// `postcss-less` marks a declaration written as `&:extend(.a);`
function isLessExtend(decl: Declaration): boolean {
  return 'extend' in decl && decl.extend === true;
}

function isInNonStandardBlock(decl: Declaration): boolean {
  const parent = ancestors(decl).next().value;

  // A Less map declared as an at-rule, such as `@config: { gap: 1rem }`
  if (parent?.type === 'atrule') {
    return parent.raws.afterName === ':';
  }

  if (parent?.type !== 'rule') {
    return false;
  }

  const { selector } = parent;

  return (
    // A Less map, such as `#theme() { gap: 1rem }`
    (selector.startsWith('#') && selector.endsWith('()')) ||
    // An SCSS nested property block, such as `font: { family: serif }`
    (selector.endsWith(':') && !selector.startsWith('--'))
  );
}
