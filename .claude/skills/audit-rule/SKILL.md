---
name: audit-rule
description: Audit an existing defensive-css rule against the Milestone 4 checklist, move it onto the shared modules and fix its defects with failing tests first. Use when asked to audit, migrate or bring an existing rule up to the v3 standard.
---

# Audit a rule

An audit brings one existing rule up to the standard a new rule meets. It moves the rule onto the shared modules, fixes every defect the checklist finds, and removes every exception it no longer needs. One rule per pull request.

[AGENTS.md](../../../AGENTS.md) defines the rule anatomy and the commands. The checklist, the confirmed defects and the overlap decisions live in [ROADMAP.md](../../../ROADMAP.md#milestone-4-audit-of-the-existing-rules). Read them there rather than from memory, because they change as audits land.

## 1. Gather what is already known

Before changing anything, collect:

- The rule's rows in **Confirmed defects** and in **Overlap with Stylelint's built-in rules**, and the traversal code the milestone's task list names for it.
- The `differences` in its `testNesting()` call, if it has any.
- What it reports today: read `rule.ts`, `utils.ts` and `rule.test.ts`, and run `npm test -- src/rules/<rule-name>`.
- Whether it reports with `word:`. A `word` finds the first match in the node's text, so `word: 'a'` highlights the `a` in `display`. Replace it with `index` and `endIndex`, or with the whole node.
- Its type assertions, its direct `.parent` reads, and any `walkRules` or regular expressions on raw values.

## 2. Settle the scope

Write the rule's scope comment first (`RULE-01`), or check the existing one, before writing tests. The comment states what the rule reports and what it deliberately allows, so the tests have something to be checked against.

Raise these with the user before going further:

- A change to what the rule reports that isn't in **Confirmed defects**.
- An overlap decision that removes an option. These are breaking.
- A case where the right answer is unclear, such as a nested form whose flat equivalent is itself debatable.

## 3. Write failing tests

Add a case for every confirmed defect and every checklist item the rule doesn't meet yet, and run the tests to see them fail. Cover at least:

- `caseVariants: true` on each `testRule()` call, and `parsers: ['scss', 'less']` where the rule reads anything a preprocessor changes.
- Range markers, `«` and `»`, on every reject case where the range is narrower than the whole node.
- Look-alikes that must not report: strings, comments, URLs, custom property names and longer identifiers.
- `var()`, `calc()` and nested functions, including a `var()` that must not be reported because its value is unknown (`RULE-04`).
- Selector lists, item by item, when the rule reads selectors.
- Inverse conditions, such as `not all and (…)`, when the rule reads conditions, giving the same result as their positive form.
- Logical properties where the rule checks a physical one.
- For a rule that pairs declarations, the coverage cases `require-flex-wrap` has: the requirement in a nested rule, in `&:hover` and under a narrower condition.

Remove each entry from the rule's `testNesting()` `differences` and see which forms fail. The audit fixes them. An entry may stay only when the flat form is itself something a preprocessor resolves, and its reason must say so.

## 4. Move onto the shared modules

| Instead of                                        | Use                                                                                                       |
| :------------------------------------------------ | :-------------------------------------------------------------------------------------------------------- |
| `walkRules`                                       | `styleRules()`, which skips keyframes and non-standard rules                                              |
| `.parent` reads                                   | `ancestors()`, `getOwner()`, `findLayer()` or `getCondition()`                                            |
| Collecting a rule's declarations by hand          | `getOwnDeclarations()`, and treat its `unresolved` as unknown                                             |
| `.parent` reads on a selector node                | `enclosingPseudos()`                                                                                      |
| Comparing conditions                              | `getCoverage()`                                                                                           |
| A declaration that needs another                  | `uncoveredTriggers()`                                                                                     |
| Regular expressions on values                     | `getFunctions()`, `getDimensions()` or component values from `css-values`                                 |
| Regular expressions on selectors                  | `getSelectors()`, `getFlatSelectors()`, `resolveSelector()`, `getCompound()` and `getUsedPseudoClasses()` |
| `prop.toLowerCase()` or comparing `prop` directly | `normalizeProperty()`                                                                                     |
| A check for SCSS or Less syntax                   | `isStandardSyntaxRule()` and `isStandardSyntaxDeclaration()`                                              |

- Walk with a property filter, such as `root.walkDecls(/^display$/i, …)`, and make cheap checks before parsing.
- Keep decisions in functions that take values, and keep walking and reporting in `rule.ts` (`RULE-02`).
- Leave no type assertion (`TS-09`), which ESLint enforces.
- Remove code the move leaves unused, including shared helpers no other rule needs (`GEN-03`).
- When a shared module lacks something the rule needs, extend the module with its own tests rather than working around it in the rule.

## 5. Breaking changes

A change to what the rule reports or fixes ships in 3.0.0, so the pull request is breaking. Then:

- Mark the title with `!`, such as `fix(require-flex-wrap)!: report the range of the display value`.
- Open the description with the exact `BREAKING CHANGE:` footer, ready to paste into the merge dialog.
- Add an entry to [`migrations/v3.json`](../../../migrations/v3.json).
- Add a row to **Breaking changes so far** in the roadmap when users must act.

A rule that now reports new problems on the same code is breaking, even when the old result was a bug.

## 6. Close out

- If the audit adds the rule's `README.md`, remove the rule from `UNDOCUMENTED_RULES` in `test/conformance.test.ts`. The test fails until you do.
- Update the roadmap: tick the rule in **Rules audited**, remove or strike its rows in **Confirmed defects**, and update **Where things stand**. Note any new defect the audit found in another rule.
- Run `npm run baseline -- --only nesting` and put the before and after in the pull request.
- Run `npm run test:compat -- --update` when the change alters what the fixtures report, and read the diff of `scripts/compat/expected.json`.

```bash
npm run lint
npm run typecheck
npm run check:unused
npm run format:check
npm test
```

Check the change against the checklists in [docs/conventions/](../../../docs/conventions/README.md), and the pull request against the audit checklist in the roadmap, item by item. Say in the description which items needed no change, and why.
