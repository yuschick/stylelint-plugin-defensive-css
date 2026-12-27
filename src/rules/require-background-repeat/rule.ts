import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getCondition,
  getOwnDeclarations,
  getParentDeclarations,
  isCoveredOrUnknown,
  isOwnedByParent,
  isStandardSyntaxDeclaration,
  styleRules,
} from '@package-lib/css-context';
import {
  getListItems,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { normalizeProperty } from '@package-utils/property';
import type { ToggleOption } from '@package-utils/toggle-option';
import { isToggleOption, toToggle } from '@package-utils/toggle-option';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { getShorthandRepeat, hasImage } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  'background-repeat'?: ToggleOption;
  'mask-repeat'?: ToggleOption;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  'background-repeat': isToggleOption,
  'mask-repeat': isToggleOption,
};

/** The properties of one kind of layered image */
interface Family {
  image: string;
  message: typeof messages.rejectedBackground;
  option: 'background-repeat' | 'mask-repeat';
  shorthand: string;
}

const families: Family[] = [
  {
    image: 'background-image',
    message: messages.rejectedBackground,
    option: 'background-repeat',
    shorthand: 'background',
  },
  {
    image: 'mask-image',
    message: messages.rejectedMask,
    option: 'mask-repeat',
    shorthand: 'mask',
  },
];

/**
 * Requires a repeat wherever a background or mask image applies, so an image
 * smaller than its box is tiled only by choice.
 *
 * Reports:
 * - `background-image` or `mask-image` with a `url()` or `image-set()` that
 *   applies anywhere a `background-repeat` or `mask-repeat` doesn't, among the
 *   declarations that style the same element
 * - a `background` or `mask` shorthand with an image layer that sets no
 *   repeat, such as the first layer of `url(a.png), url(b.png) no-repeat`,
 *   unless a longhand repeat covers it
 *
 * Allows:
 * - a gradient, which has no size of its own and fills the box
 * - a repeat from a rule that styles the same element: a nested `& {}`, or
 *   the parent of a rule that narrows it, such as `&.b` or `&:hover`
 * - a repeat under a condition the plugin can't compare with the image's
 * - a value the plugin can't read, such as `background-image: var(--image)`,
 *   or a layer with `var()` or a preprocessor variable, which may set its own
 *   repeat
 * - a rule with content the plugin can't read, such as `@include`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, and a keyframe, which isn't an element
 * - a prefixed property, such as `-webkit-mask-image`
 */
export const requireBackgroundRepeat: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const checkedFamilies = families
      .map((family) => ({
        ...family,
        ...toToggle(secondaryOptions[family.option]),
      }))
      .filter(({ isEnabled }) => isEnabled);

    if (checkedFamilies.length === 0) {
      return;
    }

    for (const ruleNode of styleRules(root)) {
      // Its declarations are judged with its parent's, as the same element
      if (isOwnedByParent(ruleNode)) {
        continue;
      }

      const own = getOwnDeclarations(ruleNode);
      const fromParents = getParentDeclarations(ruleNode);

      // Content the plugin can't read, such as an `@include`, may set the repeat
      if (own.unresolved.length > 0 || fromParents.unresolved.length > 0) {
        continue;
      }

      for (const family of checkedFamilies) {
        const triggers = own.decls.filter((decl) =>
          isTrigger({ decl, family }),
        );

        if (triggers.length === 0) {
          continue;
        }

        const requirements = [...fromParents.decls, ...own.decls]
          .filter((decl) => isRequirement({ decl, family }))
          .map(getCondition);

        for (const trigger of triggers) {
          if (
            isCoveredOrUnknown({
              condition: getCondition(trigger),
              requirements,
            })
          ) {
            continue;
          }

          // The declaration without its `!important` or `;`
          report({
            endIndex: getValueOffset(trigger) + getValueSource(trigger).length,
            index: 0,
            message: family.message,
            messageArgs: [ruleNode.selector],
            node: trigger,
            result,
            ruleName: name,
            severity: family.severity,
          });
        }
      }
    }
  },
  messages,
  meta,
  name,
  possibleOptions,
});

interface FamilyDeclOptions {
  decl: Declaration;
  family: Family;
}

function isTrigger({ decl, family }: FamilyDeclOptions): boolean {
  const prop = normalizeProperty(decl.prop);

  // Only an image can be a trigger, so other values aren't parsed
  if (
    (prop !== family.image && prop !== family.shorthand) ||
    !isStandardSyntaxDeclaration(decl)
  ) {
    return false;
  }

  const items = getListItems(decl);

  return prop === family.image
    ? items.some(hasImage)
    : getShorthandRepeat(items) === 'missing';
}

// A value only a preprocessor reads, such as `background: $background`, may
// set the repeat
function isRequirement({ decl, family }: FamilyDeclOptions): boolean {
  const prop = normalizeProperty(decl.prop);

  if (prop === `${family.shorthand}-repeat`) {
    return true;
  }

  if (prop !== family.shorthand) {
    return false;
  }

  return (
    !isStandardSyntaxDeclaration(decl) ||
    getShorthandRepeat(getListItems(decl)) === 'set'
  );
}
