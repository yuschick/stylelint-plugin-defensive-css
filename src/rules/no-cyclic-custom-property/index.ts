import stylelint from 'stylelint';

import * as meta from './meta';
import { noCyclicCustomProperty } from './rule';

export const noCyclicCustomPropertyPlugin = stylelint.createPlugin(
  meta.name,
  noCyclicCustomProperty,
);
