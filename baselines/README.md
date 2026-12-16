# Baselines

Measurements of released versions, kept so each release can be compared with the last using real data. They are records, not tests: nothing fails when a number changes. [ROADMAP.md](../ROADMAP.md#baselines) lists the parts still to come.

Each version's folder holds a readable `summary.md`, and one JSON file per part with the data behind it:

| Part             | Measures                                                                                                      |
| :--------------- | :------------------------------------------------------------------------------------------------------------ |
| `inventory.json` | Rules, fixable and deprecated rules, presets, and rules with their own doc page                               |
| `bundle.json`    | Tarball, install footprint, shipped JavaScript, dependencies, module conditions, types, and supported ranges  |
| `tests.json`     | The version's own test suite, on the lowest and latest release of every Stylelint major it claims to support |
| `nesting.json`   | Every rule against the nesting matrix, case by case, with the CSS of each case                                |

## Recording a baseline

```bash
# A published version, installed from npm into a temporary folder
npm run baseline -- --version 2.10.1

# This checkout, written to baselines/local/, which is gitignored
npm run baseline

# Only some parts, leaving summary.md as it was
npm run baseline -- --version 2.10.1 --only nesting,bundle
```

The tests part runs the suite from the version's Git tag, or from the last commit for a local baseline, so uncommitted changes are left out. Every other part that lints uses the Stylelint version this checkout uses, so the plugin is the only difference between two baselines.

When a part's cases change, such as a new form in `scripts/baseline/nesting.ts`, record the older versions again, so comparisons stay like for like.
