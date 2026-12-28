import stylelint from 'stylelint';

import * as meta from './meta';
import { requireContentAlt } from './rule';

export const requireContentAltPlugin = stylelint.createPlugin(
  meta.name,
  requireContentAlt,
);
