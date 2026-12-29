import { existsSync, readFileSync } from 'node:fs';

const REPOSITORY = 'https://github.com/yuschick/stylelint-plugin-defensive-css';

/** `../guides/presets.md` in a link, which only works inside the repository */
const relativeLinkPattern = /(?<=\]\()\.\.?\/[^)]+/g;

// A release with a page in `docs/release-notes/` uses it in place of the list of
// commits. Its links point at the release's own tag, so they keep working.
function useWrittenNotes(context) {
  const path = `docs/release-notes/${context.version}.md`;

  if (!existsSync(path)) {
    return context;
  }

  const pageUrl = `${REPOSITORY}/blob/v${context.version}/${path}`;
  const preamble = readFileSync(path, 'utf8')
    .trim()
    .replace(relativeLinkPattern, (link) => new URL(link, pageUrl).href);

  return { ...context, commitGroups: [], noteGroups: [], preamble };
}

/** @type {import('release-it').Config} */
export default {
  git: {
    commitMessage: 'chore: release v${version} [skip ci]',
    requireBranch: 'release/*',
    tagName: 'v${version}',
  },
  github: {
    makeLatest: 'legacy',
    release: true,
    releaseName: 'v${version}',
  },
  npm: {
    publish: false,
    skipChecks: true,
  },
  plugins: {
    '@release-it/conventional-changelog': {
      header:
        '# Changelog\n\nAll notable changes to this project will be documented in this file.',
      infile: 'CHANGELOG.md',
      preset: {
        name: 'conventionalcommits',
        types: [
          {
            type: 'feat',
            section: 'Features',
            effect: 'bump',
          },
          {
            type: 'fix',
            section: 'Bug Fixes',
            effect: 'bump',
          },
          {
            type: 'perf',
            section: 'Performance Improvements',
            effect: 'bump',
          },
          {
            type: 'revert',
            section: 'Reverts',
            effect: 'bump',
          },
          {
            type: 'docs',
            section: 'Documentation',
            effect: 'changelog',
          },
          {
            type: 'build',
            section: 'Build System',
            effect: 'hidden',
          },
          {
            type: 'chore',
            section: 'Miscellaneous Chores',
            effect: 'hidden',
          },
          {
            type: 'ci',
            section: 'Continuous Integration',
            effect: 'hidden',
          },
          {
            type: 'refactor',
            section: 'Code Refactoring',
            effect: 'hidden',
          },
          {
            type: 'style',
            section: 'Styles',
            effect: 'hidden',
          },
          {
            type: 'test',
            section: 'Tests',
            effect: 'hidden',
          },
        ],
      },
      // Replacing `finalizeContext` below also replaces the default that sets this
      context: { linkCompare: true },
      writerOpts: { finalizeContext: useWrittenNotes },
    },
  },
};
