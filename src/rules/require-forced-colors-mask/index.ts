import stylelint from 'stylelint';

import * as meta from './meta';
import { requireForcedColorsMask } from './rule';

export const requireForcedColorsMaskPlugin = stylelint.createPlugin(
  meta.name,
  requireForcedColorsMask,
);
