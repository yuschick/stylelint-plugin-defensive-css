import stylelint from 'stylelint';

import * as meta from './meta';
import { noUnsafeFluidFontSize } from './rule';

export const noUnsafeFluidFontSizePlugin = stylelint.createPlugin(
  meta.name,
  noUnsafeFluidFontSize,
);
