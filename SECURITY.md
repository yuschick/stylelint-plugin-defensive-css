# Security Policy

This plugin runs while you develop and in CI, not in your visitors' browsers. It still runs on your machine and reads your files, so if something looks unsafe, I'd like to know.

## Supported Versions

| Version         | Security fixes                           |
| :-------------- | :--------------------------------------- |
| 3.x             | Yes, in the latest release               |
| 2.x             | Until three months after 3.0.0 comes out |
| 1.x and earlier | No                                       |

After 3.0.0, version 2.x gets security fixes only. Every other fix goes into v3, and the [migration guide](./docs/migrations/v3.md) covers the move.

## Report a Vulnerability

Please don't open a public issue. [Report it privately on GitHub](https://github.com/yuschick/stylelint-plugin-defensive-css/security/advisories/new) instead, with:

- What someone could do with it
- The smallest CSS, config or command that shows it
- Your versions of the plugin, Stylelint and Node

A few examples of what belongs there:

- CSS that makes a rule hang or use far too much memory
- The `migrate` command changing a file it shouldn't, or running something it shouldn't
- A published version that doesn't match this repository

A rule that reports good CSS, or misses bad CSS, is a regular bug, and [a public issue](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/new/choose) is the right place for it. A vulnerability in Stylelint or PostCSS itself should go to that project.

## What Happens Next

I maintain this plugin on my own, so I can't promise a reply by a certain day, but I'll get to it as soon as I can. If the problem is confirmed, I'll work on the fix in private, release it, and then publish an advisory. If you reported it privately, I won't name you unless you ask me to. If the report was public, I'll credit you unless you'd rather I didn't.
