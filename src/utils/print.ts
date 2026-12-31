import type { Condition } from '@package-lib/css-context';
import { getCoverage } from '@package-lib/css-context';

/** `@media print`, as `getCondition()` gives it */
const print: Condition = { key: '@media print', kind: 'independent' };

/**
 * Whether `condition` applies somewhere other than print. It's false for
 * `print and (min-width: 40em)`, and for a condition the plugin can't read,
 * such as `(--print)`.
 *
 * @example
 * if (!isUsedOutsidePrint(getCondition(decl))) {
 *   return;
 * }
 */
export function isUsedOutsidePrint(condition: Condition): boolean {
  // A part named only in `within` may be related to the others in ways the
  // module can't see, so print is ruled out in the condition itself
  return (
    getCoverage({
      condition: {
        kind: 'and',
        operands: [condition, { kind: 'not', operand: print }],
      },
      within: [print],
    }) === 'not-covered'
  );
}
