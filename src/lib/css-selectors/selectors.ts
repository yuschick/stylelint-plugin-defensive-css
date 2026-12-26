import type { Rule } from 'postcss';
import type { Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

/** A block comment, even across lines, but not an SCSS `// note` */
const commentPattern = /\/\*[\s\S]*?\*\//g;

interface CachedSelectors {
  selectors: readonly Selector[];
  source: string;
}

// Parsed once per rule, and again only when its selector changes
const cachedSelectors = new WeakMap<Rule, CachedSelectors>();

/**
 * Each selector in `ruleNode`'s list, as written, so `.a, .b > .c` gives `.a`
 * and `.b > .c`. Ask `resolveSelector()` for what a nested one means.
 *
 * A list that can't be parsed gives nothing, so it is never reported. The
 * parsed selectors are shared between rules and must not be changed.
 *
 * Each node's `sourceIndex` counts from the start of `ruleNode`, comments
 * included, so it can be passed to `report()` as `index`.
 *
 * @example
 * for (const selector of getSelectors(ruleNode)) {
 * }
 */
export function getSelectors(ruleNode: Rule): readonly Selector[] {
  const source = getSelectorSource(ruleNode);
  const cached = cachedSelectors.get(ruleNode);

  if (cached?.source === source) {
    return cached.selectors;
  }

  const selectors = parseSelectors(source);

  cachedSelectors.set(ruleNode, { selectors, source });

  return selectors;
}

/**
 * The selector list of `ruleNode` as written, comments included, which is the
 * text a node's `sourceIndex` counts from.
 *
 * PostCSS keeps the original in `raws`, which is stale once a fix changes
 * `selector`, so the original is used only while the two agree.
 */
export function getSelectorSource({ raws, selector }: Rule): string {
  return raws.selector?.value === selector ? raws.selector.raw : selector;
}

// Never throws, so syntax the parser rejects can't crash Stylelint
function parseSelectors(source: string): readonly Selector[] {
  try {
    return parser().astSync(source).nodes;
  } catch {
    return [];
  }
}

/**
 * `selector` as a message shows it, without comments or the whitespace around
 * it.
 */
export function toSelectorText(selector: Selector): string {
  return String(selector).replace(commentPattern, '').trim();
}
