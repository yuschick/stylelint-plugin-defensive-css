// Prints the npm dist-tag for a release, so an older release line never moves
// `latest` or `next` away from a newer one:
//   node dist-tag.mjs official 2.10.2  ->  latest, or v2-latest once 3.x is latest
//   node dist-tag.mjs rc 3.0.0-rc.12   ->  next, or v3-next once 4.x has RCs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const [channel, version] = process.argv.slice(2);
const CHANNEL_TAGS = { official: 'latest', rc: 'next' };
const COMPETING_TAGS = { official: ['latest'], rc: ['latest', 'next'] };

if (!(channel in CHANNEL_TAGS) || !version) {
  process.stderr.write('Usage: dist-tag.mjs <official|rc> <version>\n');
  process.exit(1);
}

// Compares major.minor.patch only, so 3.0.0-rc.4 counts as 3.0.0
function toParts(value) {
  return value
    .split('-')[0]
    .split('.')
    .map((part) => Number.parseInt(part, 10));
}

function isAtLeast({ candidate, current }) {
  const candidateParts = toParts(candidate);
  const currentParts = toParts(current);
  const index = candidateParts.findIndex(
    (part, position) => part !== currentParts[position],
  );
  return (
    index === -1 || (candidateParts[index] ?? 0) > (currentParts[index] ?? 0)
  );
}

const { name } = JSON.parse(readFileSync('package.json', 'utf8'));
const distTags = JSON.parse(
  execFileSync('npm', ['view', name, 'dist-tags', '--json'], {
    encoding: 'utf8',
  }),
);

const isNewest = COMPETING_TAGS[channel]
  .map((tag) => distTags[tag])
  .filter(Boolean)
  .every((current) => isAtLeast({ candidate: version, current }));

const [major] = toParts(version);
const tag = isNewest
  ? CHANNEL_TAGS[channel]
  : `v${major}-${CHANNEL_TAGS[channel]}`;

process.stdout.write(`${tag}\n`);
