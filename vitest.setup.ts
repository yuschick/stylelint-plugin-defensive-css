import plugins from './src';
import type { TestNesting } from './test/testNesting';
import { getTestNesting } from './test/testNesting';
import type { TestRule } from './test/testRule';
import { getTestRule } from './test/testRule';
import type { TestStandardOptions } from './test/testStandardOptions';
import { getTestStandardOptions } from './test/testStandardOptions';

globalThis.testNesting = getTestNesting({ plugins });
globalThis.testRule = getTestRule({ plugins });
globalThis.testStandardOptions = getTestStandardOptions({ plugins });

declare global {
  // eslint-disable-next-line @typescript-eslint/naming-convention -- GEN-01: an ambient global declaration can never be marked as used
  var testNesting: TestNesting;
  // eslint-disable-next-line @typescript-eslint/naming-convention -- GEN-01: an ambient global declaration can never be marked as used
  var testRule: TestRule;
  // eslint-disable-next-line @typescript-eslint/naming-convention -- GEN-01: an ambient global declaration can never be marked as used
  var testStandardOptions: TestStandardOptions;
}
