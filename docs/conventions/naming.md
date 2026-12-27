---
description: 'Names for functions, values and CSS concepts.'
applyTo: '**/*.ts, **/*.mts'
paths:
  - '**/*.{ts,mts}'
---

# Naming Rules

> **Core Philosophy:** A name says what a thing is, in the words CSS already uses.

Rule IDs are permanent: rules may be reordered or retired, but an ID is never reused. See the [conventions index](README.md) for every domain. Boolean prefixes are covered by [TS-02](typescript.md#ts-02--consistent-option-names--internal-boolean-naming), and single-letter names by [GEN-02](general.md#gen-02--descriptive-identifiers-no-single-letter-names).

## Rules

### NAME-01 · A Function's Prefix Says What It Returns

- A function that returns a value **MUST** start with the prefix below that matches what it returns. A function that performs an action names the action instead, such as `registerRule`, and so does one that transforms what it's given, such as `splitAt` or `withoutWhitespace`.
- `find` **MUST** be used when the result can be `undefined`, and `get` **MUST NOT** return `undefined`.
- Vague verbs such as `check`, `handle`, `process` and `contains` **MUST NOT** be used, because they say nothing about the result.
- Stylelint and PostCSS API names keep their own shape.

| Prefix                       | Returns                                  | Example                   |
| :--------------------------- | :--------------------------------------- | :------------------------ |
| `is`, `has`, `can`, `should` | A `boolean` (TS-02)                      | `isFlexDisplay(value)`    |
| `matches`                    | A `boolean`, from comparing to a pattern | `matchesIgnorePattern()`  |
| `find`                       | The first match, or `undefined`          | `findWrapDeclaration()`   |
| `get`                        | A value that always exists               | `getReportCalls(folder)`  |
| `parse`                      | A structure built from a string          | `parseMediaQuery(params)` |
| `normalize`                  | The same type, in a canonical form       | `normalizeProperty(prop)` |
| `resolve`                    | What a reference points to               | `resolveSelector()`       |
| `to`                         | The same thing in another form           | `toRuleName(folder)`      |

```ts
/* ✅ Correct: each name says what comes back */
function hasCustomProperty(value: string): boolean {}
function getFallbacks(value: string): string[] {}

/* ❌ Incorrect: "check" hides a tuple of two unrelated results */
function checkForCustomProperty(value: string): [boolean, string[]] {}
```

### NAME-02 · Iterators Are Plural Nouns

- A generator or other lazy iterable **MUST** be named as a plural noun without a verb, so it reads naturally in a `for…of` loop.

```ts
/* ✅ Correct */
for (const ancestor of ancestors(node)) {
}

/* ❌ Incorrect */
for (const ancestor of getAncestors(node)) {
}
```

### NAME-03 · CSS Vocabulary

- Names **MUST** use the CSS specification's term for a concept, and the same term every time. The table lists the terms that are easy to drift on.
- A PostCSS `Rule` **MUST** be named `ruleNode`, because `rule` means the Stylelint rule in this codebase.

| Term          | Means                                                                    | Not                      |
| :------------ | :----------------------------------------------------------------------- | :----------------------- |
| `decl`        | A PostCSS declaration, matching the PostCSS API (GEN-02)                 | `declaration`, `d`       |
| `prop`        | A declaration's property name, matching the PostCSS API                  | `property` for that name |
| `ruleNode`    | A PostCSS `Rule`                                                         | `rule`, `node`           |
| `atRule`      | A PostCSS `AtRule`                                                       | `at`, `atrule`           |
| `selector`    | One complex selector, such as `.a > .b`                                  | a whole selector list    |
| `condition`   | A parsed `@media`, `@supports` or `@container` condition                 | `query`, `params`        |
| `guard`       | A condition a rule requires, such as `(hover: hover)`                    | `wrapper`                |
| `context`     | Every condition and parent selector that applies to a node               | `scope`, `env`           |
| `trigger`     | The declaration that makes a pairing rule apply, such as `display: flex` | `source`                 |
| `requirement` | The declaration a pairing rule asks for, such as `flex-wrap`             | `target`                 |
| `fallback`    | The second argument of `var()`, or a value declared before a modern one  | `default`                |

### NAME-04 · Constants

- Module-level value sets **MUST** be `camelCase` plural nouns, such as `overflowProperties` and `globalKeywords`.
- A regular expression constant **MUST** end in `Pattern`, such as `rawFrPattern`.
- `UPPER_CASE` is reserved for fixed configuration in scripts and tests, such as `RULES_DIR`.

```ts
/* ✅ Correct */
const protectedFunctionPattern = /(?<![\w-])(?:minmax|fit-content)\(/gi;

/* ❌ Incorrect */
const protectedFunctionStart = /(?<![\w-])(?:minmax|fit-content)\(/gi;
```

---

## Pre-Submission Checklist

- [ ] Value-returning functions use the matching prefix, and `find` is used when the result can be `undefined` (NAME-01)
- [ ] Generators are plural nouns (NAME-02)
- [ ] CSS concepts use the vocabulary table, and PostCSS rules are `ruleNode` (NAME-03)
- [ ] Value sets are plural `camelCase`, and regular expressions end in `Pattern` (NAME-04)
