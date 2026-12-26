import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { Condition } from '@package-lib/css-context';
import {
  getCondition,
  getCoverage,
  getOwnDeclarations,
  getParentDeclarations,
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
import type { SeverityProps } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { messages, meta, name } from './meta';
import { getShorthandRepeat, hasImage } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  'background-repeat'?: boolean | [boolean, SeverityProps];
  'mask-repeat'?: boolean | [boolean, SeverityProps];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  'background-repeat': [(value: unknown) => validateBasicOption(value)],
  'mask-repeat': [(value: unknown) => validateBasicOption(value)],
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
    const checkedFamilies = families.filter(
      ({ option }) => secondaryOptions[option] !== false,
    );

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
        const option = secondaryOptions[family.option];

        for (const trigger of triggers) {
          if (isCovered({ requirements, trigger: getCondition(trigger) })) {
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
            // Without a severity of its own, an option takes the rule's
            severity: Array.isArray(option) ? option[1].severity : undefined,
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
  if (!isStandardSyntaxDeclaration(decl)) {
    return false;
  }

  const prop = normalizeProperty(decl.prop);

  if (prop === family.image) {
    return getListItems(decl).some(hasImage);
  }

  return (
    prop === family.shorthand &&
    getShorthandRepeat(getListItems(decl)) === 'missing'
  );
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

interface IsCoveredOptions {
  requirements: Condition[];
  trigger: Condition;
}

// A requirement may apply wherever the trigger does, or the plugin can't tell
function isCovered({ requirements, trigger }: IsCoveredOptions): boolean {
  const [firstRequirement, ...otherRequirements] = requirements;

  return (
    firstRequirement !== undefined &&
    getCoverage({
      condition: trigger,
      within: [firstRequirement, ...otherRequirements],
    }) !== 'not-covered'
  );
}
