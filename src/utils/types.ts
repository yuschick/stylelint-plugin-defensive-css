import type { Severity } from 'stylelint';

/** The severity an option may set for its own problems */
export interface SeverityProps {
  severity?: Severity;
}

/** An option that takes one item, or a list of them */
export type ListOption<Item> = Item | Item[];
