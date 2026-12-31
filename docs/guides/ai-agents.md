---
title: AI Agents
description: Teach Claude Code, Codex, Copilot and other agents to write CSS that passes the rules.
---

<a href="../../README.md"><img src="../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# AI Agents

An agent writes CSS much like the rest of us on a busy day. It looks right, it works on this screen with this content, and `flex-wrap` is nowhere to be found.

The linter catches that afterward. But it's nicer when there's less to catch, so the plugin ships with a skill: a set of instructions an agent reads when it's about to touch your styles.

## What the Skill Does

[The skill](../../skills/defensive-css/SKILL.md) has an agent do three things:

1. **Find the rules your project uses,** so it doesn't follow ones you've turned off.
2. **Write styles that follow them,** with a short instruction for each rule and [examples](../../skills/defensive-css/examples.md) for when the syntax isn't clear.
3. **Lint its own work,** fix what it caused, and repeat. It leaves your config and any older problems alone, and tells you about them instead.

The plugin needs to be [installed and configured](./getting-started.md) first. The skill follows your config. It doesn't replace it.

## Add It to Your Project

The skill is already in `node_modules`, but agents don't look there. The [`skills`](https://github.com/vercel-labs/skills) command line tool puts it where they do:

```bash
npx skills sync --include stylelint-plugin-defensive-css
```

It links to the copy in `node_modules`, so the skill always matches the version of the plugin you have. The command links it for the agents it finds on your computer. To choose one yourself, add its name, such as `--agent claude-code`. Without `--include`, it adds the skills from all your other dependencies too.

By default, the links are added to `.gitignore`, so everyone on the team runs the command once. If you'd rather not think about it, install `skills` as a dev dependency and let a `prepare` script do it after every install:

```json
{
  "scripts": {
    "prepare": "skills sync --include stylelint-plugin-defensive-css --yes --no-frozen-lockfile"
  }
}
```

Keep `--no-frozen-lockfile`. Without it, the script fails in CI when `skills-lock.json` is missing, or older than the plugin. And if you deploy with `npm ci --omit=dev`, add `--ignore-scripts` there, because `skills` won't be installed.

### Without Another Tool

It's only a folder, so copying it works too. For Claude Code:

```bash
mkdir -p .claude/skills
cp -R node_modules/stylelint-plugin-defensive-css/skills/defensive-css .claude/skills/
```

For the other tools below, use `.agents/skills` in place of `.claude/skills`. A copy doesn't update itself, so replace it when you update the plugin.

## Coming From v2?

There's a second skill for that, and you only need it once. The [migration guide](../migrations/v3.md#two-shortcuts) shows how to add it.

## Use It

Most of the time there's nothing to do. Ask for a card or a menu, and the agent picks up the skill when it sees the work involves styles. You can also ask for it by name:

| Tool                                                                                                | Reads skills from | Ask for it with      |
| :-------------------------------------------------------------------------------------------------- | :---------------- | :------------------- |
| [Claude Code](https://code.claude.com/docs/en/skills)                                               | `.claude/skills`  | `/defensive-css`     |
| [Codex](https://learn.chatgpt.com/docs/build-skills)                                                | `.agents/skills`  | `$defensive-css`     |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/)                                                | `.agents/skills`  | Its name in a prompt |
| [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills), in VS Code | `.agents/skills`  | `/defensive-css`     |
| [Grok Build](https://docs.grok.com/build/agents-window/skills), formerly Cursor                     | `.agents/skills`  | `/defensive-css`     |

Using something else? Many tools read `.agents/skills`, so it's worth a try.

If your tool doesn't find the skill, it may not follow links. Add `--copy` to the `sync` command to get real files, and run it again after each update.

## Make It Stick

Agents choose when to use a skill, and sometimes they choose wrong. A few lines in the instructions your agent always reads, such as `AGENTS.md` or `CLAUDE.md`, make it more likely:

```md
## Styles

Before writing or changing CSS, read
`node_modules/stylelint-plugin-defensive-css/skills/defensive-css/SKILL.md`
and follow it. Lint every file you change with Stylelint before you finish.
```

This also works for a tool that has no skills at all.

And keep Stylelint in CI. A skill is advice, and advice can be ignored. By people, too.

## Build Your Own

Making a tool of your own? The package has every rule as data, with its description, options, autofix, page and setting in each preset:

```js
import manifest from "stylelint-plugin-defensive-css/rules.json" with { type: "json" };
```
