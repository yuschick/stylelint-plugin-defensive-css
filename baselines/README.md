# Baselines

Measurements of released versions, kept so each release can be compared with the last using real data. They are records, not tests: nothing fails when a number changes.

Each version's folder holds a readable `summary.md`, and one JSON file per part with the data behind it:

| Part               | Measures                                                                                                     |
| :----------------- | :----------------------------------------------------------------------------------------------------------- |
| `inventory.json`   | Rules, fixable and deprecated rules, presets, and rules with their own doc page                              |
| `bundle.json`      | Tarball, install footprint, shipped JavaScript, dependencies, module conditions, types, and supported ranges |
| `tests.json`       | The version's own test suite, on the lowest and latest release of every Stylelint major it claims to support |
| `nesting.json`     | Every rule against the nesting matrix, case by case, with the CSS of each case                               |
| `correctness.json` | Every case without options in the current rule tests: false alarms, misses, positions and fixes              |
| `real-world.json`  | Problems each rule reports on published stylesheets, with every rule turned on                               |
| `performance.json` | Each rule's median time over several runs on the same stylesheets, next to some built-in rules               |

## Recording a baseline

```bash
# A published version, installed from npm into a temporary folder
npm run baseline -- --version 2.10.1

# This checkout, written to baselines/local/, which is gitignored
npm run baseline

# This checkout, as a version that isn't published yet
npm run baseline -- --as 3.0.0

# Only some parts, replacing just their sections of summary.md
npm run baseline -- --version 2.10.1 --only nesting,bundle
```

The tests part runs the suite from the version's Git tag, or from the last commit for a local baseline, so uncommitted changes are left out. Every other part that lints uses the Stylelint version this checkout uses, so the plugin is the only difference between two baselines.

When a part's cases change, such as a rule's tests, a new form in `scripts/baseline/nesting-forms.ts` or a new stylesheet in `scripts/baseline/fixtures/`, record the older versions again, so comparisons stay like for like.

The real-world and performance parts lint the stylesheets in [`scripts/baseline/fixtures/`](../scripts/baseline/fixtures/README.md), copied unchanged from npm with their licenses. Performance runs each pass in its own process under Stylelint's `TIMING`, and times depend on the machine, so compare two versions only when they were recorded on the same machine in one session.

## Comparing two baselines

```bash
npm run baseline:compare -- 2.10.1 3.0.0
```

It prints a comparison and writes it to `compared-with-2.10.1.md` in the newer version's folder. Either version can be `local`. It stops when the two were recorded with different cases.

Quote the correctness numbers with care. Many of those cases were written because 2.10.1 got them wrong, so they show how much was fixed, not how often 2.10.1 is wrong about ordinary CSS.
