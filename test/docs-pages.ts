/**
 * Reads the documentation pages for `docs.test.ts` and the conformance test:
 * their front matter, headings, links and code blocks.
 */

import { globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..');

/** Whether an example is one the rule reports, marked ❌, or allows, marked ✅ */
type Verdict = 'fails' | 'passes';

export interface CodeBlock {
  code: string;
  /** The nearest Stylelint config above it, under the same heading */
  config?: string;
  /** The heading it's under, without its `#` */
  heading: string;
  language: string;
  line: number;
  verdict?: Verdict;
}

export interface DocsPage {
  blocks: CodeBlock[];
  /** Front matter, such as `title`, or nothing for a page without one */
  frontMatter: Record<string, string>;
  headings: string[];
  /** Relative links and image sources, as written */
  links: string[];
  /** From the repository's root, such as `docs/guides/presets.md` */
  path: string;
}

/** `title: require-flex-wrap`, but not an indented or empty value */
const frontMatterPattern = /^(\w+): (.+)$/;

/** An opening fence, such as ```` ```css ````, but not a closing one */
const fencePattern = /^```(\w+)$/;

/** `## Options`, but not `#` in the middle of a line */
const headingPattern = /^#{1,6} (.+)$/;

/** `❌ Before`, or a heading such as `### ✅ Passing Examples` */
const verdictPattern = /^(?:#+ )?(✅|❌) /u;

/** `](./presets.md)`, `src="…"` and `href="…"`, but not a link to a website */
const linkPattern =
  /(?:\]\(|(?:src|srcset|href)=")(?!https?:|mailto:)([^)"\s]+)/g;

/** Whether a JSON block is a Stylelint config that turns on rules */
export function isConfig(code: string): boolean {
  return /"(?:extends|rules)":/.test(code);
}

// A plain or quoted string on one line, which is all our front matter holds
function parseYamlString(value: string): string {
  if (value.startsWith('"')) {
    return String(JSON.parse(value));
  }

  return value.startsWith("'")
    ? value.slice(1, -1).replaceAll("''", "'")
    : value;
}

/** Every page of the documentation, apart from the archive and conventions */
export function getPagePaths(): string[] {
  return globSync(
    [
      'README.md',
      'CONTRIBUTING.md',
      'docs/README.md',
      'docs/guides/*.md',
      'docs/migrations/*.md',
      'docs/release-notes/*.md',
      'skills/*/SKILL.md',
      'src/rules/*/README.md',
    ],
    { cwd: ROOT },
  ).sort();
}

export function readPage(path: string): DocsPage {
  const lines = readFileSync(join(ROOT, path), 'utf8').split('\n');
  const bodyIndex = lines[0] === '---' ? lines.indexOf('---', 1) + 1 : 0;
  const page: DocsPage = {
    blocks: [],
    frontMatter: Object.fromEntries(
      lines.slice(0, bodyIndex).flatMap((line) => {
        const [, key, value] = frontMatterPattern.exec(line) ?? [];

        return key && value ? [[key, parseYamlString(value)]] : [];
      }),
    ),
    headings: [],
    links: [],
    path,
  };
  let config: string | undefined;
  let openBlock: CodeBlock | undefined;
  let verdict: Verdict | undefined;

  lines.forEach((line, index) => {
    if (index < bodyIndex) {
      return;
    }

    if (openBlock) {
      if (line !== '```') {
        openBlock.code += `${line}\n`;

        return;
      }

      if (openBlock.language === 'json' && isConfig(openBlock.code)) {
        config = openBlock.code;
      }

      page.blocks.push(openBlock);
      openBlock = undefined;

      return;
    }

    const language = fencePattern.exec(line)?.[1];

    if (language) {
      openBlock = {
        code: '',
        config,
        heading: page.headings.at(-1) ?? '',
        language,
        line: index + 1,
        verdict,
      };

      return;
    }

    const heading = headingPattern.exec(line)?.[1];

    if (heading) {
      page.headings.push(heading);
      config = undefined;
      verdict = undefined;
    }

    const symbol = verdictPattern.exec(line)?.[1];

    if (symbol) {
      verdict = symbol === '✅' ? 'passes' : 'fails';
    }

    page.links.push(
      ...[...line.matchAll(linkPattern)].flatMap(([, link]) => link ?? []),
    );
  });

  return page;
}

/** The options a rule's page describes, from the headings under "Options" */
export function getDocumentedOptions({ headings }: DocsPage): string[] {
  return headings
    .slice(headings.indexOf('Options') + 1, headings.indexOf('Examples'))
    .map((heading) => heading.replaceAll('`', ''))
    .filter((option) => option !== 'true');
}

/** The anchor GitHub gives a heading, such as `why-it-matters` */
function toAnchor(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replaceAll(' ', '-');
}

/** Where a relative link leads, and whether its anchor is a heading there */
export function resolveLink({ link, page }: { link: string; page: DocsPage }): {
  hasAnchor: boolean;
  path: string;
} {
  const [file = '', anchor] = link.split('#');
  const path = file === '' ? page.path : join(dirname(page.path), file);

  return {
    hasAnchor:
      anchor === undefined ||
      (path.endsWith('.md') &&
        readPage(path).headings.map(toAnchor).includes(anchor)),
    path,
  };
}
