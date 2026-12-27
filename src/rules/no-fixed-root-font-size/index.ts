import stylelint from 'stylelint';

import * as meta from './meta';
import { noFixedRootFontSize } from './rule';

export const noFixedRootFontSizePlugin = stylelint.createPlugin(
  meta.name,
  noFixedRootFontSize,
);
