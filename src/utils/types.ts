import type { Severity } from 'stylelint';

export interface SeverityProps {
  severity?: Severity;
}

export const severityOption: Record<'severity', Severity[]> = {
  severity: ['error', 'warning'],
};
