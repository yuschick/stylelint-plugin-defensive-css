---
name: write-rule-docs
description: Write or revise a rule's README.md or a guide in docs/, in the project's voice and template, with tested examples. Use when documenting a new rule, changing what a rule reports, or editing any page of the documentation.
---

# Write the documentation

Each rule's page is the `README.md` in its folder, and guides are in `docs/guides/`. The reader has usually just met a report they don't understand. The page has to tell them why it matters and what to do.

## 1. Get the facts first

- What the rule reports and allows: its scope comment in `rule.ts`, and its tests. Never describe behavior from memory.
- Browser support: look it up in [`web-features`](https://github.com/web-platform-dx/web-features) or MDN. Say since when every major browser supports it, by month and year, and name any exception.
- References: MDN, the specification, and WCAG where it applies. Open each link before adding it. A page stands on its own, so don't rely on defensivecss.dev.

Invent nothing. If a claim has no source, leave it out.

## 2. Follow the template

`npm run scaffold:rule` creates it, and `test/conformance.test.ts` checks the sections and their order.

| Section         | Holds                                                                                                         |
| :-------------- | :------------------------------------------------------------------------------------------------------------ |
| Front matter    | `title`, the rule's name, `description`, one sentence that also goes in the table of rules, and `instruction` |
| Why It Matters  | Who runs into the problem, what they see, and how the fix helps. No options or edge cases.                    |
| Options         | `true`, then a heading for each option: what it does, its default, a config, and an example of its effect     |
| Examples        | ❌ Failing Examples, then ✅ Passing Examples. The most common case comes first.                              |
| Autofix         | Only for a fixable rule: one block before and one after                                                       |
| Good to Know    | Optional. A few surprises, each led by a bold sentence, not a copy of the scope comment                       |
| Browser Support | One or two sentences                                                                                          |
| References      | Links                                                                                                         |

The `instruction` is for an agent that is about to write CSS, and goes in the skill the package ships, `skills/defensive-css/SKILL.md`. Unlike the description, it says exactly what to write: an imperative sentence or two, with the property and value in backticks. Following it must be enough to pass the rule with its default options.

## 3. Write tested examples

`test/docs.test.ts` lints every `css`, `scss` and `less` block:

- Each block needs a ❌ or ✅ above it, in a heading or at the start of a line, followed by a space. The mark lasts until the next mark or heading.
- Under ❌, every top-level rule in the block must be reported. Under ✅, nothing may be.
- A block is linted with the config above it under the same heading. Without one, a rule's page uses the rule set to `true`, and a guide uses the first config on the page.
- In **Autofix**, the block before must become the block after.
- Give each example in a block its own class, because some rules pair declarations across rules with the same selector.

Never write between `<!-- generated:… -->` and `<!-- /generated -->`. Run `npm run docs:update` instead, after changing a preset, a description, an instruction, an example, a rule's metadata or `migrations/v3.json`.

## 4. Use the right voice

The docs are written as the author, Daniel Yuschick: a friend explaining something over coffee, not a specification.

- **Open with a situation, not a definition.** A longer name, a phone, a person tabbing through the page. The CSS comes second.
- **"We" to guide, "you" to address, "I" for experience.** Use contractions. Never invent an experience for "I".
- **Vary the rhythm.** Longer explanations, then a short one. "The ring is gone. So is the only thing telling a keyboard user where they are."
- **People first.** Accessibility is about someone being included, not about compliance.
- **No blame.** Explain how a pattern happens, because it usually started with a good reason.
- **Strong advice with a release valve.** Say what you'd recommend, then when it doesn't apply.
- **A light touch of humor,** about once a page, and never at the reader's expense.
- **Plain headings** in Title Case, and no emoji beyond ✅, ❌, ⚠️ and 🔧.

Leave out marketing words ("powerful", "seamless", "game-changing"), absolutes without a caveat, and anything that talks down to the reader, such as "simply" or "obviously".

**American English only:** color, behavior, center, gray, recognize, canceled. Quotations and names someone else owns keep their spelling.

## 5. Images

Images come from `assets/`. Anything with a `--light` and a `--dark` version goes in a `<picture>` with both, as in the root `README.md`. Give a wide image a `width` but no `height`, because GitHub shrinks only the width and distorts it. `icon.svg` works on either. Every image needs an `alt`, or a link's destination when it is the link. Use relative links and paths throughout, except for the banner in the root `README.md`. npm shows that page too and can't load relative paths there, so its URLs name a commit. After changing the banner, merge the new images, then put that commit in all four URLs.

## 6. Verify

```bash
npm run docs:update
npm run format:check
npm test -- test/docs.test.ts test/conformance.test.ts
```

Then read the page out loud. If it doesn't sound like a person, it isn't done.
