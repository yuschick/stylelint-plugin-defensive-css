---
description: 'How a Stylelint rule in this plugin is written, from its scope to its reports.'
applyTo: 'src/rules/**'
paths:
  - 'src/rules/**'
---

# Rule Authoring Rules

> **Core Philosophy:** A rule reports only what it can prove, and says plainly what that is.

Rule IDs are permanent: rules may be reordered or retired, but an ID is never reused. See the [conventions index](README.md) for every domain. [AGENTS.md](../../AGENTS.md) covers a rule's files and its `report()` shape.

## Rules

### RULE-01 · Every Rule States Its Scope

- The exported rule in `rule.ts` **MUST** have a TSDoc comment that opens with a summary of what the rule enforces and why, followed by two lists:
  - **Reports:** each pattern the rule reports.
  - **Allows:** valid code that looks similar and is deliberately not reported.
- The comment **MUST** be updated in the same pull request as any change to what the rule reports.
- `test/conformance.test.ts` checks that the comment exists with both lists.

```ts
/* ✅ Correct */
/**
 * Requires flex containers to say how their items wrap, so a row of items
 * that outgrows its container wraps instead of overflowing.
 *
 * Reports:
 * - `display: flex` or `inline-flex` without a `flex-wrap` or `flex-flow`
 *   that sets wrapping
 *
 * Allows:
 * - a container whose `flex-direction` is `column`, which grows downward
 * - `flex-wrap: nowrap`, which is an explicit choice
 */
export const requireFlexWrap: Rule = (primaryOption) => {};

/* ❌ Incorrect: no scope, so the boundary lives only in the tests */
export const requireFlexWrap: Rule = (primaryOption) => {};
```

### RULE-02 · Decisions Live in Pure Functions

- `rule.ts` **MUST** handle options, walking the tree and reporting. Whether something is a problem **MUST** be decided by a function that takes values, such as a `prop`, a `value`, a parsed selector or a node's conditions.
- A decision function **MUST NOT** receive the Stylelint `result`, call `report()` or change a node.
- Decision functions are tested directly when a case is easier to state as a value than as CSS.

```ts
/* ✅ Correct: the decision takes values */
root.walkDecls(/^display$/i, (decl) => {
  if (!isFlexDisplay(decl.value)) {
    return;
  }

  report({ … });
});

/* ❌ Incorrect: the decision reaches into the tree and reports */
function checkDisplay({ decl, result }: CheckDisplayOptions) {
  if (decl.parent?.type === 'rule' && decl.value.includes('flex')) {
    report({ … });
  }
}
```

### RULE-03 · Every Problem in One Run

- A rule **MUST** check every node independently and report every problem it finds in one run. It **MUST NOT** stop walking after its first report.
- Each problem **MUST** be reported once, on the node and range it concerns, so a fix in one place never reveals a problem somewhere else.
- Stopping early is only for answering a single question about a single node, such as searching ancestors for a guard.

```ts
/* ✅ Correct */
root.walkRules((ruleNode) => {
  if (isGuarded(ruleNode)) {
    return;
  }

  report({ … });
});

/* ❌ Incorrect: everything after the first problem stays hidden */
root.walkRules((ruleNode) => {
  if (!isGuarded(ruleNode)) {
    report({ … });

    return false;
  }
});
```

### RULE-04 · Unknown Is Not a Problem

- When a rule can't determine a value, condition or selector, it **MUST NOT** report. This covers a `var()` with no known value, a selector the selector module can't resolve, and syntax only a preprocessor understands.
- A rule **MUST** decide this deliberately, with a test, rather than letting the unknown case fall through to a report or a crash.

```ts
/* ✅ Correct */
const value = resolveValue(decl.value);

if (value.isUnknown) {
  return;
}

/* ❌ Incorrect: `var(--columns)` is reported as if it were `1fr` */
if (decl.value.includes('fr')) {
  report({ … });
}
```

---

## Pre-Submission Checklist

- [ ] The exported rule's scope comment has a summary, **Reports:** and **Allows:**, and matches the change (RULE-01)
- [ ] Decisions live in functions that take values, never `result` or `report()` (RULE-02)
- [ ] Every problem is reported in one run, once, on its own node (RULE-03)
- [ ] Unknown values, conditions and selectors are never reported, and a test proves it (RULE-04)
