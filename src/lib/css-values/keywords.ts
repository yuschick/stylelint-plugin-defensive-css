import { isTokenNode } from '@csstools/css-parser-algorithms';
import { isTokenIdent } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';

/**
 * The keywords of the value of `decl`, in lowercase and source order, such as
 * `['block', 'flex']` for `display: Block FLEX`. Comments are left out.
 *
 * A value with anything else at its top level, such as `var()`, a number or a
 * string, gives `undefined`, because its keywords can't be known. So does a
 * value that can't be parsed. A rule treats either as unknown, never as a
 * value without the keyword it looks for.
 *
 * @example
 * findKeywords(decl)?.includes('wrap');
 */
export function findKeywords(decl: Declaration): string[] | undefined {
  const keywords: string[] = [];
  const topLevelParts = getComponentValues(decl).filter(
    ({ containers }) => containers.length === 0,
  );

  for (const { componentValue } of topLevelParts) {
    if (!isTokenNode(componentValue) || !isTokenIdent(componentValue.value)) {
      return undefined;
    }

    keywords.push(componentValue.value[4].value.toLowerCase());
  }

  return keywords.length > 0 ? keywords : undefined;
}
