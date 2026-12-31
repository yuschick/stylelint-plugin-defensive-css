---
title: require-at-layer
description: Put every style in a cascade layer.
instruction: "Put every rule and every `@keyframes` inside an `@layer`. Use the layers the project already has."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-at-layer

Put every style in a cascade layer.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Without layers, whose styles win comes down to specificity and which file happened to load last. In a small project we can keep that in our heads. In a design system used by several teams, it turns into an arms race. One team adds a class, the next adds an ID, and sooner or later someone reaches for `!important`.

Cascade layers let us decide the order up front. A layer that comes later beats one that comes earlier, however specific the selectors are. There's a catch though. Styles outside a layer beat every normal style inside one, so a single stray rule can quietly undo the whole arrangement.

Layers only work when everything is in one.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-at-layer": true
  }
}
```

### `supportedLayerNames`

The only layers styles may be in. Without it, any layer will do. Names are compared in full, so `@layer ds { @layer components {} }` is `ds.components`.

```json
{
  "rules": {
    "defensive-css/require-at-layer": [
      true,
      { "supportedLayerNames": ["ds.components", "ds.utilities"] }
    ]
  }
}
```

✅ Passing with this option:

```css
@layer ds.components {
  .card {
    color: black;
  }
}

@layer ds {
  @layer utilities {
    .hidden {
      display: none;
    }
  }
}
```

❌ Failing with this option:

```css
@layer components {
  .card {
    color: black;
  }
}
```

## Examples

### ❌ Failing Examples

```css
.card {
  color: black;
}

/* Layers decide which keyframes win too */
@keyframes fade {
  from {
    opacity: 0;
  }
}
```

### ✅ Passing Examples

```css
@layer components {
  .card {
    color: black;
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }
}

/* A layer inside the rule works just as well */
.badge {
  @layer components {
    color: black;
  }
}
```

## Good to Know

- **Each rule with styles outside a layer is reported,** nested ones included. Moving the outermost rule into a layer fixes everything inside it.
- **`@font-face` and `@page` don't need a layer,** and a rule without any styles of its own is left alone.
- **It's quite the commitment for an existing codebase,** which is why only the [strict preset](../../../docs/guides/presets.md#strict) turns it on. Starting with `"severity": "warning"` is a good way in.

## Browser Support

`@layer` has been supported in every major browser since March 2022.

## References

- [MDN: `@layer`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer)
- [CSS Cascade specification: cascade layers](https://drafts.csswg.org/css-cascade-5/#layering)
