---
description: 'What comments explain, where documentation goes, and how comments are written.'
applyTo: '**/*.ts, **/*.mts, **/*.mjs'
paths:
  - '**/*.{ts,mts,mjs}'
---

# Comment Rules

> **Core Philosophy:** Code says what happens. Comments say why.

Rule IDs are permanent: rules may be reordered or retired, but an ID is never reused. See the [conventions index](README.md) for every domain. A rule's scope comment is covered by [RULE-01](rules.md#rule-01--every-rule-states-its-scope).

## Rules

### DOC-01 · Comments Explain Why

- A comment **MUST** explain what the code can't say itself: why it exists, a constraint it works around, or a case it deliberately leaves out.
- A comment **MUST NOT** restate what the next line does.
- When behavior follows a detail of a specification or a browser quirk, the comment **MUST** link the source.

```ts
/* ✅ Correct: explains a decision */
// `flex-flow` can set the direction and the wrap in one declaration
if (prop === 'flex-flow') {
}

/* ❌ Incorrect: narrates the condition */
// Check for flex-flow
if (prop === 'flex-flow') {
}
```

### DOC-02 · Documented Declarations

- Every export from `src/utils/`, and every export of a shared module such as the traversal module, **MUST** have a TSDoc comment (`/** … */`), so its purpose shows when hovered in an editor.
- A helper inside a rule folder needs one only when its name and types don't fully explain it (GEN-03).
- Every regular expression constant **MUST** have a TSDoc comment giving an example it matches and one it deliberately doesn't.
- A file **MUST NOT** carry `@author`, `@license` or `@fileoverview` headers, since Git and `LICENSE` already hold that. Scripts and test infrastructure open with a short comment on their purpose and usage. Rules state their scope with RULE-01.

```ts
/* ✅ Correct */
/** A standalone `1fr` token, such as in `1fr 2fr`, but not `11fr` or `2.1fr` */
const rawFrPattern = /(?<![\w.-])1fr\b/gi;

/* ❌ Incorrect: a regular expression left to be decoded */
const rawFrPattern = /(?<![\w.-])1fr\b/gi;
```

### DOC-03 · Comment Style

- Comments **MUST** be written in sentence case, with code, properties and values in backticks.
- A `//` comment is a single phrase without a closing period. A `/** … */` block uses full sentences when it runs longer than one.
- Commented-out code **MUST NOT** be committed. Git keeps the history.
- A `TODO` **MUST** say what is left to do and link an issue or the roadmap milestone that resolves it, such as `// TODO: remove once the Milestone 3 traversal module lands`.

```ts
/* ✅ Correct */
// Rule functions keep the positional signature Stylelint defines

/* ❌ Incorrect */
// rule functions keep the positional signature stylelint defines.
// const legacy = node.parent?.parent;
// TODO: fix this
```

---

## Pre-Submission Checklist

- [ ] Comments explain why, and link the source for specification details (DOC-01)
- [ ] Shared exports and regular expressions have TSDoc, and files carry no author or license headers (DOC-02)
- [ ] Sentence case, backticks for code, no commented-out code, and every `TODO` links where it is resolved (DOC-03)
