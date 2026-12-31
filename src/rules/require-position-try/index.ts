import stylelint from 'stylelint';

import * as meta from './meta';
import { requirePositionTry } from './rule';

export const requirePositionTryPlugin = stylelint.createPlugin(
  meta.name,
  requirePositionTry,
);
