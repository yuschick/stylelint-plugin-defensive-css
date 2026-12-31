import {
  isTokenComment,
  isTokenEOF,
  isTokenWhitespace,
  tokenize,
} from '@csstools/css-tokenizer';

import type { Condition } from './condition';

/**
 * A part of a condition the module reads but doesn't evaluate, such as
 * `(min-width: 40em)`, keyed by its tokens. Parts written the same way, apart
 * from whitespace and comments, share a key, so they are known to be the same
 * condition: `.a { @media (min-width: 40em) { … } }` and
 * `@media (min-width:40em) { .a { … } }` agree.
 */
export function toIndependentCondition(css: string): Condition {
  const key = tokenize({ css })
    .filter(
      (token) =>
        !isTokenWhitespace(token) &&
        !isTokenComment(token) &&
        !isTokenEOF(token),
    )
    .map((token) => token[1])
    .join(' ');

  return { key, kind: 'independent' };
}
