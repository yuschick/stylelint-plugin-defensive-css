import { isTokenNode } from '@csstools/css-parser-algorithms';
import { isTokenIdent } from '@csstools/css-tokenizer';
import type {
  MediaCondition,
  MediaFeature,
  MediaInParens,
  MediaQuery,
} from '@csstools/media-query-list-parser';
import {
  isMediaCondition,
  isMediaConditionListWithAnd,
  isMediaConditionListWithOr,
  isMediaFeature,
  isMediaFeatureBoolean,
  isMediaFeaturePlain,
  isMediaNot,
  isMediaQueryWithType,
  isMediaQueryWithoutType,
  parse,
} from '@csstools/media-query-list-parser';
import type { AtRule, Node } from 'postcss';

import { ancestors } from './ancestors';
import { getAtRuleCondition, getAtRuleName } from './at-rules';
import { toIndependentCondition } from './independent';
import type { MediaFeatureName } from './media-features';
import { isMediaFeatureName, mediaFeatures } from './media-features';
import type { SupportsCapability } from './supports';
import { parseSupportsCondition } from './supports';

/**
 * When a node applies, as a boolean expression over media features and the
 * capabilities `@supports` tests.
 *
 * - `feature`: a media feature has one value, such as `(hover: hover)`
 * - `capability`: the browser supports a capability, such as dynamic viewport
 *   units for `@supports (height: 100dvh)`
 * - `independent`: true or false regardless of everything the module
 *   evaluates, such as `(width > 1px)`, `print` or `selector(:has(a))`. Parts
 *   with the same `key` are the same condition, and parts with different keys
 *   may be related in ways the module can't see.
 * - `unknown`: anything the module can't read, such as SCSS `#{$query}`
 *
 * An `and` with no operands is always true.
 */
export type Condition =
  | { capability: SupportsCapability; kind: 'capability' }
  | { feature: MediaFeatureName; kind: 'feature'; value: string }
  | { kind: 'and'; operands: Condition[] }
  | { key: string; kind: 'independent' }
  | { kind: 'not'; operand: Condition }
  | { kind: 'or'; operands: Condition[] }
  | { kind: 'unknown' };

const unknown: Condition = { kind: 'unknown' };

interface CachedCondition {
  condition: Condition;
  params: string;
}

// Parsed once per at-rule, and again only when its `params` change
const cachedConditions = new WeakMap<AtRule, CachedCondition>();

/**
 * The combined condition of every at-rule enclosing `node`, such as
 * `(hover: hover)` for a declaration in `@media (hover: hover) { .a { … } }`.
 * Ask about a declaration rather than its rule, so `.a:hover { @media … }` is
 * judged by the condition the declaration actually has.
 */
export function getCondition(node: Node): Condition {
  const operands: Condition[] = [];

  for (const ancestor of ancestors(node)) {
    if (ancestor.type !== 'atrule') {
      continue;
    }

    const atRuleCondition = getAtRuleCondition(ancestor);

    if (atRuleCondition === 'media' || atRuleCondition === 'supports') {
      operands.push(getPreludeCondition(ancestor));
    } else if (atRuleCondition === 'independent') {
      operands.push(
        toIndependentCondition(
          `@${getAtRuleName(ancestor)} ${ancestor.params}`,
        ),
      );
    } else if (atRuleCondition === 'unknown') {
      operands.push(unknown);
    }
  }

  return { kind: 'and', operands };
}

function getPreludeCondition(atRule: AtRule): Condition {
  const cached = cachedConditions.get(atRule);

  if (cached?.params === atRule.params) {
    return cached.condition;
  }

  const condition =
    getAtRuleCondition(atRule) === 'media'
      ? parseMediaQueryList(atRule.params)
      : parseSupportsCondition(atRule.params);

  cachedConditions.set(atRule, { condition, params: atRule.params });

  return condition;
}

// Never throws, so a parser change can't crash Stylelint
function parseMediaQueryList(params: string): Condition {
  let parseErrorCount = 0;
  let mediaQueries: MediaQuery[];

  try {
    mediaQueries = parse(params, {
      onParseError: () => {
        parseErrorCount += 1;
      },
      preserveInvalidMediaQueries: true,
    });
  } catch {
    return unknown;
  }

  if (parseErrorCount > 0) {
    return unknown;
  }

  return { kind: 'or', operands: mediaQueries.map(toQueryCondition) };
}

function toQueryCondition(mediaQuery: MediaQuery): Condition {
  if (isMediaQueryWithoutType(mediaQuery)) {
    return toCondition(mediaQuery.media);
  }

  // An invalid query is false in CSS, but here it's usually preprocessor syntax
  if (!isMediaQueryWithType(mediaQuery)) {
    return unknown;
  }

  const mediaType = mediaQuery.getMediaType().toLowerCase();
  const operands: Condition[] = [];

  // An empty prelude is an empty query list, which is always true
  if (mediaType !== '' && mediaType !== 'all') {
    operands.push(toIndependentCondition(`@media ${mediaType}`));
  }

  if (mediaQuery.media) {
    operands.push(toCondition(mediaQuery.media));
  }

  const condition: Condition = { kind: 'and', operands };

  return mediaQuery.getModifier().toLowerCase() === 'not'
    ? { kind: 'not', operand: condition }
    : condition;
}

function toCondition(mediaCondition: MediaCondition): Condition {
  const { media } = mediaCondition;

  if (isMediaNot(media)) {
    return { kind: 'not', operand: toInParensCondition(media.media) };
  }

  if (isMediaConditionListWithAnd(media)) {
    return {
      kind: 'and',
      operands: [media.leading, ...media.list.map((item) => item.media)].map(
        toInParensCondition,
      ),
    };
  }

  if (isMediaConditionListWithOr(media)) {
    return {
      kind: 'or',
      operands: [media.leading, ...media.list.map((item) => item.media)].map(
        toInParensCondition,
      ),
    };
  }

  return toInParensCondition(media);
}

function toInParensCondition(mediaInParens: MediaInParens): Condition {
  const { media } = mediaInParens;

  if (isMediaCondition(media)) {
    return toCondition(media);
  }

  if (isMediaFeature(media)) {
    return toFeatureCondition(media);
  }

  // General enclosed syntax, such as `(#{$query})`
  return unknown;
}

function toFeatureCondition(mediaFeature: MediaFeature): Condition {
  const name = mediaFeature.getName().toLowerCase();

  // A custom media query, such as `(--hover)`, is defined elsewhere
  if (name.startsWith('--')) {
    return unknown;
  }

  if (!isMediaFeatureName(name)) {
    return toIndependentCondition(`@media ${mediaFeature.toString()}`);
  }

  const { feature } = mediaFeature;
  const [falseValue] = mediaFeatures[name];

  if (isMediaFeatureBoolean(feature)) {
    return {
      kind: 'not',
      operand: { feature: name, kind: 'feature', value: falseValue },
    };
  }

  // A discrete feature has no range form, so `(hover > none)` is invalid
  if (!isMediaFeaturePlain(feature)) {
    return toIndependentCondition(`@media ${mediaFeature.toString()}`);
  }

  const { value } = feature.value;

  // A value that isn't a keyword, such as `1`, can't be one of the feature's values
  if (!isTokenNode(value) || !isTokenIdent(value.value)) {
    return unknown;
  }

  return {
    feature: name,
    kind: 'feature',
    value: value.value[4].value.toLowerCase(),
  };
}
