import type { AtRule, Declaration, Rule } from 'postcss';

import type { Layer } from '@package-lib/css-context';
import {
  ancestors,
  getOwner,
  isAtRule,
  isScssVariable,
} from '@package-lib/css-context';
import { getSelectorSource } from '@package-lib/css-selectors';

/** What a layer applies to: a style rule, or a whole `@keyframes` */
export type StyledBlock = AtRule | Rule;

/**
 * The style rule or `@keyframes` that `decl` belongs to, or `undefined` for a
 * descriptor, such as in `@font-face`, and for what CSS never outputs in
 * place, such as an SCSS variable or a declaration in a mixin.
 */
export function findStyledBlock(decl: Declaration): StyledBlock | undefined {
  if (isScssVariable(decl.prop)) {
    return undefined;
  }

  const owner = getOwner(decl);

  if (owner.kind === 'style-rule') {
    return owner.ruleNode;
  }

  return owner.kind === 'keyframe'
    ? ancestors(owner.ruleNode).find(isAtRule('keyframes'))
    : undefined;
}

/**
 * How many characters come before the space and `{` of `block`, such as the
 * selector of a rule or `@keyframes fade`.
 */
export function getPreludeLength(block: StyledBlock): number {
  if (block.type === 'rule') {
    return getSelectorSource(block).length;
  }

  const { name, params, raws } = block;

  // An at-rule created by another plugin has no `afterName`, and prints a space
  return `@${name}${raws.afterName ?? ' '}${raws.params?.raw ?? params}`.length;
}

/** Why a block's layer isn't allowed, with what its message needs */
export type LayerProblem =
  { kind: 'not-wrapped' } | { kind: 'unsupported-name'; layerName: string };

interface FindLayerProblemOptions {
  /** The layer the styles are in, or `undefined` outside every layer */
  layer: Layer | undefined;
  /** Every layer is allowed when it's empty */
  supportedLayerNames: string[];
}

/**
 * The problem with a layer, or `undefined` when it's allowed or can't be
 * known, such as SCSS `#{$layer}`.
 */
export function findLayerProblem({
  layer,
  supportedLayerNames,
}: FindLayerProblemOptions): LayerProblem | undefined {
  if (!layer) {
    return { kind: 'not-wrapped' };
  }

  if (supportedLayerNames.length === 0 || layer.kind === 'unknown') {
    return undefined;
  }

  const layerName = layer.kind === 'named' ? layer.name : '';

  return supportedLayerNames.includes(layerName)
    ? undefined
    : { kind: 'unsupported-name', layerName };
}
