---
title: no-mixed-vendor-prefixes
description: Give each vendor prefix a rule of its own.
instruction: "Give each vendor prefix a rule of its own. Never list `::-webkit-` and `::-moz-` selectors together."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-mixed-vendor-prefixes

Give each vendor prefix a rule of its own.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Grouping selectors keeps our CSS tidy, until one browser doesn't recognize one of them. When that happens, it doesn't skip the selector it doesn't know. It throws away the entire rule.

So when `::-webkit-input-placeholder` and `::-moz-placeholder` share a rule, each prefix is the reason the other one fails. All that styling, and nobody gets it.

Vendor prefixes feel quite ancient these days, but they still turn up, especially in legacy codebases. Splitting them up is all it takes.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-mixed-vendor-prefixes": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

```css
.input::-webkit-input-placeholder,
.input::-moz-placeholder {
  color: #222;
}

/* One unknown selector inside :not() drops the rule too */
.field:not(:-webkit-autofill, :-moz-autofill) {
  color: #222;
}

/* A browser that drops the parent drops what's nested in it */
.search:-webkit-autofill {
  &:-moz-autofill {
    color: #222;
  }
}
```

### ✅ Passing Examples

```css
.input::-webkit-input-placeholder {
  color: #222;
}

.input::-moz-placeholder {
  color: #222;
}

/* :is() and :where() skip only the selectors a browser doesn't know */
.field:is(:-webkit-autofill, :-moz-autofill) {
  color: #222;
}

/* A class can be called whatever it likes */
.icon-ms-word,
.icon-o-ring {
  color: #222;
}
```

## Good to Know

- **One prefix beside the standard selector is allowed,** as in `::-moz-placeholder, ::placeholder`. Browsers that don't know the prefix will still drop that rule, so it's worth splitting those too.
- **Want no prefixes at all?** Stylelint already has a rule for that: [`selector-no-vendor-prefix`](https://stylelint.io/user-guide/rules/selector-no-vendor-prefix/).

## Browser Support

This is how selector lists work in every browser. The forgiving behavior of `:is()` has been supported in every major browser since January 2021.

## References

- [Selectors specification: grouping](https://drafts.csswg.org/selectors/#grouping)
- [Selectors specification: forgiving selector lists](https://drafts.csswg.org/selectors/#forgiving-selector)
- [MDN: vendor prefix](https://developer.mozilla.org/en-US/docs/Glossary/Vendor_Prefix)
