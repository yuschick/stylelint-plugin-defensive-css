import stylelint from 'stylelint';

import * as meta from './meta';
import { noConcatenatedUnit } from './rule';

export const noConcatenatedUnitPlugin = stylelint.createPlugin(
  meta.name,
  noConcatenatedUnit,
);
