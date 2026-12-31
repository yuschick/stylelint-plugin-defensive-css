import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { assertNodeVersion, MINIMUM_NODE_VERSION } from './node-version';

describe('assertNodeVersion', () => {
  it.each(['18.20.8', '20.19.0', '22.2.0', '22.11.0'])(
    'throws on Node %s',
    (version) => {
      expect(() => {
        assertNodeVersion(version);
      }).toThrow(`needs Node 22.12.0 or newer, but this is Node ${version}`);
    },
  );

  it.each(['22.12.0', '22.13.1', '24.0.0', '100.0.0'])(
    'accepts Node %s',
    (version) => {
      expect(() => {
        assertNodeVersion(version);
      }).not.toThrow();
    },
  );

  it('matches the version in package.json', () => {
    const packageText = readFileSync(
      new URL('../../package.json', import.meta.url),
      'utf8',
    );

    expect(JSON.parse(packageText)).toMatchObject({
      engines: { node: `>=${MINIMUM_NODE_VERSION}` },
    });
  });
});
