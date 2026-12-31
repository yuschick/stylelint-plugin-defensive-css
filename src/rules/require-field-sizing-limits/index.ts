import stylelint from 'stylelint';

import * as meta from './meta';
import { requireFieldSizingLimits } from './rule';

export const requireFieldSizingLimitsPlugin = stylelint.createPlugin(
  meta.name,
  requireFieldSizingLimits,
);
