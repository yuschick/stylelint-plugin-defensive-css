/** The lowest version in `engines`, which npm only warns about */
export const MINIMUM_NODE_VERSION = '22.12.0';

/**
 * Throws when `version` of Node is too old for the plugin. Without it, the
 * first rule to use something newer fails with an error that explains nothing.
 */
export function assertNodeVersion(version: string): void {
  const isSupported =
    version.localeCompare(MINIMUM_NODE_VERSION, 'en', { numeric: true }) >= 0;

  if (!isSupported) {
    throw new Error(
      `stylelint-plugin-defensive-css needs Node ${MINIMUM_NODE_VERSION} or newer, but this is Node ${version}. Upgrade Node, in CI too.`,
    );
  }
}
