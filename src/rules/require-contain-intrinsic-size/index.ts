import stylelint from 'stylelint';

import * as meta from './meta';
import { requireContainIntrinsicSize } from './rule';

export const requireContainIntrinsicSizePlugin = stylelint.createPlugin(
  meta.name,
  requireContainIntrinsicSize,
);
