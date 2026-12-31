import stylelint from 'stylelint';

import * as meta from './meta';
import { requireIfElse } from './rule';

export const requireIfElsePlugin = stylelint.createPlugin(
  meta.name,
  requireIfElse,
);
