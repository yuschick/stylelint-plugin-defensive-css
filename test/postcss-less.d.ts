/**
 * Types for `postcss-less`, which ships none. It exports a standard PostCSS
 * syntax, so PostCSS's own types describe it. `@types/postcss-less` covers v4
 * and doesn't match the v9 used here.
 */

declare module 'postcss-less' {
  import type { Parser, Root, Stringifier } from 'postcss';

  const less: { parse: Parser<Root>; stringify: Stringifier };

  // eslint-disable-next-line import-x/no-default-export -- RX-04: describes the default export `postcss-less` already has
  export default less;
}
