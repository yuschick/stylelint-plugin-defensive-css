<a href="./README.md"><img src="./assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# Contributing

Thanks for wanting to help! Bug reports, ideas for rules, typo fixes and pull requests are all welcome, and none of them is too small.

## Report a Bug

A rule that reports good CSS, or misses bad CSS, is a bug. [Open an issue](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/new/choose) with:

- The smallest bit of CSS that shows it
- Your config for the rule
- What you expected, and what happened
- Your versions of Stylelint and the plugin

If the bug is a security problem, please [report it privately](./SECURITY.md) instead.

## Suggest a Rule

The best rules start with a real bug. Tell us about the CSS that broke, when it broke and what would have prevented it.

A few questions we ask of every new rule:

- **Does Stylelint already do this?** This plugin adds to Stylelint. It doesn't repeat it.
- **Can the rule tell good CSS from bad?** If valid code looks just like the problem, the rule would be guessing, and nobody keeps a linter that guesses.
- **Is there a clear way to fix it?** Being told something is wrong is only useful when we know what to do next.

Please open an issue before writing the code. It'd be a shame to put in the work and then find out it overlaps with something else.

## Set Up the Project

You'll need the version of Node in [`.nvmrc`](./.nvmrc).

```bash
git clone https://github.com/yuschick/stylelint-plugin-defensive-css.git
cd stylelint-plugin-defensive-css
npm install
npm test
```

[AGENTS.md](./AGENTS.md) is the reference for everything else: each command, how the code is laid out, what a rule is made of and how to test one. Don't let the name fool you. It's for people too.

## Make a Change

1. Branch from `release/v3.0.0` until v3 is out.
2. For a bug, start with a failing test. For a new rule, start with `npm run scaffold:rule -- <rule-name>`.
3. Follow the [code conventions](./docs/conventions/README.md). The linter knows most of them, so you don't have to.
4. Run the checks:

   ```bash
   npm run lint
   npm run typecheck
   npm run check:unused
   npm run format:check
   npm test
   ```

5. Open a pull request with a title that follows [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), such as `fix(require-flex-wrap): handle nested rules`. It becomes the changelog entry.

One rule per pull request makes for a much nicer review.

## Write Documentation

Each rule's page is the `README.md` in its folder, and the guides are in [`docs/guides/`](./docs/README.md). A few things happen behind the scenes:

- **The examples are tested.** Everything under ❌ has to be reported, and everything under ✅ has to pass. If an example lies, `npm test` says so.
- **The tables are generated** from the rules, the presets and the first lines of each page. After changing any of those, run `npm run docs:update`. It also updates the skill we ship for AI agents, which takes the `instruction` and examples from each rule's page.
- **The spelling is American English.** Color, behavior, center.

As for the tone, write like you're explaining it to a colleague. Start with the person who runs into the bug, then get to the CSS.
