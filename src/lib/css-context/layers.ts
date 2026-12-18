import {
  isTokenDelim,
  isTokenEOF,
  isTokenIdent,
  tokenize,
} from '@csstools/css-tokenizer';
import type { AtRule, Node } from 'postcss';

import { ancestors } from './ancestors';
import { isAtRule } from './at-rules';

/**
 * The cascade layer a node is in.
 *
 * - `named`: the full name, built from every enclosing `@layer`, such as `a.b`
 * - `anonymous`: an `@layer` without a name encloses the node, so the layer
 *   can't be named or added to from anywhere else
 * - `unknown`: a layer name the module can't read, such as SCSS `#{$layer}`
 */
export type Layer =
  { kind: 'anonymous' } | { kind: 'named'; name: string } | { kind: 'unknown' };

const isLayerAtRule = isAtRule('layer');

/**
 * The cascade layer `node` is in, or `undefined` outside every layer. Nested
 * layers join their names, so `@layer a { @layer b {} }` and `@layer a.b {}`
 * are both `a.b`.
 * https://drafts.csswg.org/css-cascade-5/#layer-names
 *
 * @example
 * const layer = findLayer(ruleNode);
 *
 * if (!layer) {
 *   report({ … });
 * }
 */
export function findLayer(node: Node): Layer | undefined {
  const layerAtRules = ancestors(node).filter(isLayerAtRule).toArray();

  if (layerAtRules.length === 0) {
    return undefined;
  }

  const layerNames = layerAtRules.reverse().map(parseLayerName);

  if (layerNames.includes('')) {
    return { kind: 'anonymous' };
  }

  if (layerNames.includes(undefined)) {
    return { kind: 'unknown' };
  }

  return { kind: 'named', name: layerNames.join('.') };
}

// The layer's name, an empty string for an anonymous layer, or `undefined`
// when the prelude isn't one `<layer-name>`, such as `a, b` or `#{$layer}`
function parseLayerName(atRule: AtRule): string | undefined {
  const tokens = tokenize({ css: atRule.params }).filter(
    (token) => !isTokenEOF(token),
  );
  const identValues: string[] = [];

  // A name alternates identifiers and `.` separators, such as `a.b`
  for (const [index, token] of tokens.entries()) {
    const isIdentPosition = index % 2 === 0;

    if (isIdentPosition && isTokenIdent(token)) {
      identValues.push(token[4].value);
      continue;
    }

    if (!isIdentPosition && isTokenDelim(token) && token[4].value === '.') {
      continue;
    }

    return undefined;
  }

  // A name can't end with a separator, such as `a.`
  if (tokens.length % 2 === 0 && tokens.length > 0) {
    return undefined;
  }

  return identValues.join('.');
}
