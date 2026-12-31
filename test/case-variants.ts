/**
 * Letter-case variants for rule tests: property names and keywords are
 * case-insensitive in CSS, so a rule must give the same result for
 * `DISPLAY: FLEX` as for `display: flex`.
 */

import {
  isTokenIdent,
  mutateIdent,
  stringify,
  tokenize,
} from '@csstools/css-tokenizer';
import postcss from 'postcss';

/**
 * Gives the code with every property name and keyword uppercased. Selectors,
 * strings, URLs and custom properties keep their case, because those are
 * case-sensitive. Only ASCII letters change, so every problem keeps its range.
 */
export function toUppercaseVariant(code: string): string {
  const root = postcss.parse(code);

  root.walkDecls((decl) => {
    // A custom property's name and value are both case-sensitive
    if (decl.prop.startsWith('--')) {
      return;
    }

    const tokens = tokenize({ css: decl.raws.value?.raw ?? decl.value });

    tokens.forEach((token) => {
      if (!isTokenIdent(token) || token[4].value.startsWith('--')) {
        return;
      }

      mutateIdent(token, toAsciiUppercase(token[4].value));
    });

    decl.prop = toAsciiUppercase(decl.prop);
    decl.value = stringify(...tokens);
    delete decl.raws.value;
  });

  return root.toString();
}

// `toUpperCase()` turns `ß` into `SS`, which would move every range after it
function toAsciiUppercase(text: string): string {
  return text.replaceAll(/[a-z]+/g, (letters) => letters.toUpperCase());
}
