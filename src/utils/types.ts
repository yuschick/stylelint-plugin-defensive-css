import type { Severity } from 'stylelint';

export interface SeverityProps {
  severity?: Severity;
}

/** An option that takes one item, or a list of them */
export type ListOption<Item> = Item | Item[];

export const severityOption: Record<'severity', Severity[]> = {
  severity: ['error', 'warning'],
};
