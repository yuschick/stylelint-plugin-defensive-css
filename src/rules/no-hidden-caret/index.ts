import stylelint from 'stylelint';

import * as meta from './meta';
import { noHiddenCaret } from './rule';

export const noHiddenCaretPlugin = stylelint.createPlugin(
  meta.name,
  noHiddenCaret,
);
