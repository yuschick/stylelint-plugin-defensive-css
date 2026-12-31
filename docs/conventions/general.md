---
description: 'Cross-cutting rules for all code in this repository.'
applyTo: '**'
---

# General Rules

> **Core Philosophy:** Clear and stable code over complex abstractions.

Rule IDs are permanent: rules may be reordered or retired, but an ID is never reused. See the [conventions index](README.md) for every domain.

## Rules

### GEN-01 · Strict Linter Compliance & Suppression Discipline

- All code **MUST** pass ESLint, Prettier and type-checking with zero warnings or errors.
- When a lint or type error occurs, the code **MUST** be refactored to comply rather than suppressing the check.
- Any unavoidable suppression directive **MUST** name the exact rule being overridden and explain why it is bypassed. Bare, untargeted directives are **STRICTLY FORBIDDEN**.
- A suppression that can eventually be removed **MUST** also link a tracking issue or `TODO`. A permanent one, such as matching a Stylelint API shape, needs only its reason.
- `@ts-ignore` **MUST NOT** be used. Prefer `@ts-expect-error`, so the suppression fails once the underlying error is resolved.

```ts
/* ✅ Correct: exact rule and explanation */
// eslint-disable-next-line no-restricted-syntax -- TS-03: mirrors Stylelint's (primary, secondary) rule signature
function createRule(primary: unknown, secondary: SecondaryOptions) {}

/* ❌ Incorrect: bare directive with no rule target or reason */
// @ts-ignore
const value = node.params;
```

### GEN-02 · Descriptive Identifiers (No Single-Letter Names)

- All identifiers, including parameters, loop indices, exception bindings and callback arguments, **MUST** use descriptive, full-word names.
- Single-letter names (`e`, `i`, `v`, `x`, `t`) and truncations (`err`, `idx`) are **STRICTLY FORBIDDEN**.
- Array iteration parameters **MUST** use domain-descriptive nouns such as `decl`, `selector` or `node`, and full positional names such as `index`.
- Exception parameters in `catch` blocks **MUST** be named `error` or `unknownError`.
- `decl` is the accepted name for a PostCSS declaration, matching the PostCSS API.

```ts
/* ✅ Correct */
const longhands = values.filter((value, index) => value !== '' && index > 0);

/* ❌ Incorrect */
const longhands = values.filter((v, i) => v !== '' && i > 0);
```

### GEN-03 · Minimal Surface

- Code **MUST** exist for a present need. An option, parameter, export, branch or type **MUST NOT** be added for a caller that doesn't exist yet.
- A helper with a single caller **MUST** stay inline unless its name explains a concept the caller would otherwise have to spell out, such as `isColumnDirection(value)`.
- A change **SHOULD** remove what it makes unused in the same pull request, rather than leaving it for later.
- An abstraction **MUST** wait for its second real use. Two similar blocks are acceptable; a third is the signal to extract.

```ts
/* ✅ Correct: the helper names a concept */
if (isColumnDirection(value)) {
  return;
}

/* ❌ Incorrect: an option nobody passes, "for later" */
interface HasMatchingAncestorOptions {
  maxDepth?: number;
  node: ChildNode;
  predicate: (ancestor: AtRule | Root | Rule) => boolean;
}
```

### GEN-04 · Return Early

- Functions and callbacks **MUST** handle the cases that end them first, with guard clauses, so the main path is not nested.
- An `else` **MUST NOT** follow a block that returns, and an `if` **MUST NOT** be the only statement in an `else`.
- Inside a walk callback, `return` skips the current node. Use it the same way.
- **Exception:** a callback that only collects matches **MAY** keep its `if` around the one `push()`.

```ts
/* ✅ Correct */
root.walkRules((ruleNode) => {
  if (!ruleNode.selector.includes(':hover')) {
    return;
  }

  checkHover(ruleNode);
});

/* ❌ Incorrect */
root.walkRules((ruleNode) => {
  if (ruleNode.selector.includes(':hover')) {
    checkHover(ruleNode);
  }
});
```

---

## Pre-Submission Checklist

- [ ] Zero suppressions without an exact rule and reason (GEN-01)
- [ ] Descriptive identifiers, with no single-letter names (GEN-02)
- [ ] Nothing added for a caller that doesn't exist, and nothing left unused (GEN-03)
- [ ] Guard clauses first, and no `else` after a return (GEN-04)
