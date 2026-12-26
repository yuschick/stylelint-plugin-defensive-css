import type { Declaration } from 'postcss';
import postcss from 'postcss';
import scss from 'postcss-scss';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { getCondition } from './condition';
import type { Coverage, Guard } from './coverage';
import {
  findSharedCondition,
  getCoverage,
  isCoveredOrUnknown,
} from './coverage';

const HOVER_GUARDS = [
  { feature: 'hover', value: 'hover' },
  { feature: 'any-hover', value: 'hover' },
] satisfies [Guard, ...Guard[]];

interface GetOnlyDeclOptions {
  css: string;
  parser?: typeof postcss.parse;
}

function getOnlyDecl({
  css,
  parser = postcss.parse,
}: GetOnlyDeclOptions): Declaration {
  const decls: Declaration[] = [];

  parser(css).walkDecls((decl) => {
    decls.push(decl);
  });

  const [decl] = decls;

  if (!decl || decls.length > 1) {
    throw new Error(`Expected one declaration, found ${decls.length}`);
  }

  return decl;
}

function getHoverCoverage(css: string): Coverage {
  return getCoverage({
    condition: getCondition(getOnlyDecl({ css })),
    within: HOVER_GUARDS,
  });
}

function wrap(params: string): string {
  return `@media ${params} { .a { color: red } }`;
}

describe('getCoverage', () => {
  it.each([
    '(hover: hover)',
    '(any-hover: hover)',
    '(hover)',
    '(any-hover)',
    '( hover : hover )',
    '(HOVER: HOVER)',
    'not (hover: none)',
    'all and (hover: hover)',
    'screen and (hover: hover)',
    '(min-width: 1px) and (hover: hover)',
    '(hover: hover) or (any-hover: hover)',
    '(hover: hover), (any-hover: hover)',
    '(hover: hover) and (not (pointer: coarse))',
    'not all and (hover: none)',
    'not all and (hover: none) and (any-hover: none)',
  ])('covers `@media %s`', (params) => {
    expect(getHoverCoverage(wrap(params))).toBe('covered');
  });

  it.each([
    '(hover: none)',
    '(min-width: 1px)',
    'screen',
    'print',
    'all',
    '(hover: hover), print',
    '(hover: hover) or (min-width: 1px)',
    'not (hover: hover)',
    'not all and (hover: hover)',
    '(width > 1px)',
    '(hover > 1)',
    'only screen',
  ])('does not cover `@media %s`', (params) => {
    expect(getHoverCoverage(wrap(params))).toBe('not-covered');
  });

  it('does not cover a node outside any at-rule', () => {
    expect(getHoverCoverage('.a { color: red }')).toBe('not-covered');
  });

  it.each([
    'not all',
    '(hover: none) and (hover: hover)',
    '(hover: on-demand)',
  ])('covers `@media %s`, which can never be true', (params) => {
    expect(getHoverCoverage(wrap(params))).toBe('covered');
  });

  it('combines nested at-rules in any order', () => {
    expect(
      getHoverCoverage(
        '@media (min-width: 1px) { @media (hover: hover) { .a { color: red } } }',
      ),
    ).toBe('covered');
    expect(
      getHoverCoverage(
        '@media (hover: hover) { .a { @supports (display: grid) { color: red } } }',
      ),
    ).toBe('covered');
  });

  it('judges the declaration, not the rule around it', () => {
    expect(
      getHoverCoverage('.a:hover { @media (hover: hover) { color: red } }'),
    ).toBe('covered');
  });

  it.each([
    '@supports (display: grid)',
    '@container (width > 1px)',
    '@starting-style',
    '@layer base',
    '@scope (.card)',
  ])('treats `%s` as independent of hover', (prelude) => {
    expect(getHoverCoverage(`${prelude} { .a { color: red } }`)).toBe(
      'not-covered',
    );
  });

  it.each([
    ['an at-rule it does not know', '@custom-hover { .a { color: red } }'],
    ['a custom media query', wrap('(--can-hover)')],
    ['general enclosed syntax', wrap('(hover: hover) or (#{$query})')],
    ['a value that is not a keyword', wrap('(hover: 1)')],
    ['an invalid range', wrap('(hover > none)')],
  ])('is unknown with %s', (_description, css) => {
    expect(getHoverCoverage(css)).toBe('unknown');
  });

  it.each([
    ['an interpolated query', '@media #{$query} { .a { color: red } }'],
    ['a variable query', '@media $query { .a { color: red } }'],
    [
      'an interpolated value',
      '@media (hover: #{$value}) { .a { color: red } }',
    ],
    ['a variable value', '@media (hover: $value) { .a { color: red } }'],
    ['a mixin', '@include hover { .a { color: red } }'],
  ])('is unknown with SCSS %s', (_description, css) => {
    expect(
      getCoverage({
        condition: getCondition(getOnlyDecl({ css, parser: scss.parse })),
        within: HOVER_GUARDS,
      }),
    ).toBe('unknown');
  });

  it('stays covered when an unknown part cannot matter', () => {
    expect(
      getHoverCoverage(
        '@custom-hover { @media (hover: hover) { .a { color: red } } }',
      ),
    ).toBe('covered');
  });

  it('accepts a single guard', () => {
    expect(
      getCoverage({
        condition: getCondition(
          getOnlyDecl({ css: wrap('(any-hover: hover)') }),
        ),
        within: [{ feature: 'hover', value: 'hover' }],
      }),
    ).toBe('not-covered');
  });

  describe('equivalent forms', () => {
    interface GetFeatureCoverageOptions {
      guard: Guard;
      params: string;
    }

    function getFeatureCoverage({
      guard,
      params,
    }: GetFeatureCoverageOptions): Coverage {
      return getCoverage({
        condition: getCondition(getOnlyDecl({ css: wrap(params) })),
        within: [guard],
      });
    }

    // Each row lists every way to write one condition, then the guard it
    // matches and the guard it rules out, so each form is checked both ways
    it.each([
      {
        forms: [
          '(prefers-reduced-motion: reduce)',
          'not (prefers-reduced-motion: no-preference)',
          '(prefers-reduced-motion)',
        ],
        matches: { feature: 'prefers-reduced-motion', value: 'reduce' },
        rulesOut: { feature: 'prefers-reduced-motion', value: 'no-preference' },
      },
      {
        forms: [
          '(prefers-reduced-motion: no-preference)',
          'not (prefers-reduced-motion: reduce)',
          'not all and (prefers-reduced-motion: reduce)',
        ],
        matches: { feature: 'prefers-reduced-motion', value: 'no-preference' },
        rulesOut: { feature: 'prefers-reduced-motion', value: 'reduce' },
      },
      {
        forms: [
          '(forced-colors: none)',
          'not (forced-colors: active)',
          'not (forced-colors)',
        ],
        matches: { feature: 'forced-colors', value: 'none' },
        rulesOut: { feature: 'forced-colors', value: 'active' },
      },
      {
        forms: ['(hover: hover)', 'not (hover: none)', '(hover)'],
        matches: { feature: 'hover', value: 'hover' },
        rulesOut: { feature: 'hover', value: 'none' },
      },
    ] satisfies { forms: string[]; matches: Guard; rulesOut: Guard }[])(
      'treats every form of $matches.feature: $matches.value alike',
      ({ forms, matches, rulesOut }) => {
        for (const params of forms) {
          expect(getFeatureCoverage({ guard: matches, params })).toBe(
            'covered',
          );
          expect(getFeatureCoverage({ guard: rulesOut, params })).toBe(
            'not-covered',
          );
        }
      },
    );

    it('covers a condition that can never apply', () => {
      expect(
        getCoverage({
          condition: getCondition(
            getOnlyDecl({
              css: '@media (prefers-reduced-motion: reduce) { @media (prefers-reduced-motion: no-preference) { .a { color: red } } }',
            }),
          ),
          within: [{ feature: 'hover', value: 'hover' }],
        }),
      ).toBe('covered');
    });
  });

  it('types guards from the media feature table', () => {
    expectTypeOf<{ feature: 'hover'; value: 'hover' }>().toExtend<Guard>();
    expectTypeOf<{ feature: 'hover'; value: 'reduce' }>().not.toExtend<Guard>();
    expectTypeOf<{ feature: 'hovr'; value: 'hover' }>().not.toExtend<Guard>();
    expectTypeOf<{
      feature: 'prefers-reduced-motion';
      value: 'reduce';
    }>().toExtend<Guard>();
    expectTypeOf<{
      feature: 'prefers-reduced-motion';
      value: 'hover';
    }>().not.toExtend<Guard>();
  });
});

describe('getCoverage with a `@supports` guard', () => {
  const SUPPORTED = [
    { capability: 'dynamic-viewport-units', isSupported: true },
  ] satisfies [Guard, ...Guard[]];
  const UNSUPPORTED = [
    { capability: 'dynamic-viewport-units', isSupported: false },
  ] satisfies [Guard, ...Guard[]];

  interface GetSupportsCoverageOptions {
    css: string;
    within: readonly [Guard, ...Guard[]];
  }

  function getSupportsCoverage({
    css,
    within,
  }: GetSupportsCoverageOptions): Coverage {
    return getCoverage({
      condition: getCondition(getOnlyDecl({ css })),
      within,
    });
  }

  function wrapSupports(params: string): string {
    return `@supports ${params} { .a { height: 100vh } }`;
  }

  it.each([
    '(height: 100dvh)',
    '(min-height: 100dvh)',
    '(block-size: 1svb)',
    '(width: 100LVW)',
    '(height: calc(100dvh - 1rem))',
    '(--x: 1dvmin)',
    '(min-height: 100dvh) and (not (display: grid))',
    '(height: 100dvh) and (display: grid)',
    '(height: 100dvh) or (height: 100svh)',
    'not (not (height: 100dvh))',
    '((height: 100dvh))',
  ])('counts `@supports %s` as dynamic viewport units', (params) => {
    expect(
      getSupportsCoverage({ css: wrapSupports(params), within: SUPPORTED }),
    ).toBe('covered');
    expect(
      getSupportsCoverage({ css: wrapSupports(params), within: UNSUPPORTED }),
    ).toBe('not-covered');
  });

  it.each([
    'not (height: 100dvh)',
    'NOT (height: 100DVH)',
    'not ((height: 100dvh) or (height: 100svh))',
    '(display: grid) and (not (height: 100dvh))',
  ])('counts `@supports %s` as no dynamic viewport units', (params) => {
    expect(
      getSupportsCoverage({ css: wrapSupports(params), within: UNSUPPORTED }),
    ).toBe('covered');
    expect(
      getSupportsCoverage({ css: wrapSupports(params), within: SUPPORTED }),
    ).toBe('not-covered');
  });

  it.each([
    '(display: grid)',
    'not (display: grid)',
    '(height: 100vh)',
    'selector(:has(a))',
    '(height: 100dvh) or (display: grid)',
  ])('does not count `@supports %s` either way', (params) => {
    expect(
      getSupportsCoverage({ css: wrapSupports(params), within: SUPPORTED }),
    ).toBe('not-covered');
    expect(
      getSupportsCoverage({ css: wrapSupports(params), within: UNSUPPORTED }),
    ).toBe('not-covered');
  });

  it('is unknown for a test it cannot read', () => {
    expect(
      getSupportsCoverage({
        css: wrapSupports('(height: 100vh) and $query'),
        within: SUPPORTED,
      }),
    ).toBe('unknown');
  });

  it('combines nested `@supports` and `@media` with `and`', () => {
    const css =
      '@media (hover: hover) { @supports (height: 100dvh) { .a { height: 100vh } } }';

    expect(getSupportsCoverage({ css, within: SUPPORTED })).toBe('covered');
    expect(
      getSupportsCoverage({
        css,
        within: [{ feature: 'hover', value: 'hover' }],
      }),
    ).toBe('covered');
    expect(
      getSupportsCoverage({
        css,
        within: [{ feature: 'hover', value: 'none' }],
      }),
    ).toBe('not-covered');
  });

  it('covers a condition that can never apply', () => {
    expect(
      getSupportsCoverage({
        css: '@supports (height: 100dvh) { @supports not (height: 1svh) { .a { height: 100vh } } }',
        within: SUPPORTED,
      }),
    ).toBe('covered');
  });

  it('types guards from the capability table', () => {
    expectTypeOf<{
      capability: 'dynamic-viewport-units';
      isSupported: false;
    }>().toExtend<Guard>();
    expectTypeOf<{
      capability: 'dynamic-viewport-unit';
      isSupported: true;
    }>().not.toExtend<Guard>();
    expectTypeOf<{
      capability: 'dynamic-viewport-units';
      feature: 'hover';
      isSupported: true;
      value: 'hover';
    }>().not.toExtend<Guard>();
  });
});

describe('getCoverage within the conditions of other declarations', () => {
  interface GetPairCoverageOptions {
    css: string;
    parser?: typeof postcss.parse;
  }

  // The trigger is the one `display`, and every `flex-wrap` is a requirement
  function getPairCoverage({
    css,
    parser = postcss.parse,
  }: GetPairCoverageOptions): Coverage {
    const triggers: Declaration[] = [];
    const requirements: Declaration[] = [];

    parser(css).walkDecls((decl) => {
      (decl.prop === 'display' ? triggers : requirements).push(decl);
    });

    const [trigger] = triggers;
    const [firstRequirement, ...otherRequirements] = requirements;

    if (!trigger || !firstRequirement || triggers.length > 1) {
      throw new Error('Expected one trigger and at least one requirement');
    }

    return getCoverage({
      condition: getCondition(trigger),
      within: [
        getCondition(firstRequirement),
        ...otherRequirements.map(getCondition),
      ],
    });
  }

  it.each([
    ['both unconditional', '.a { display: flex; flex-wrap: wrap }'],
    [
      'both in one condition',
      '.a { @media (min-width: 40em) { display: flex; flex-wrap: wrap } }',
    ],
    [
      'the same condition written twice',
      '.a { @media (min-width: 40em) { display: flex } @media ( min-width:40em ) { flex-wrap: wrap } }',
    ],
    [
      'a requirement wider than the trigger',
      '.a { @media screen and (min-width: 40em) { display: flex } @media (min-width: 40em) { flex-wrap: wrap } }',
    ],
    [
      'requirements that together allow every hover value',
      '.a { display: flex; @media (hover: hover) { flex-wrap: wrap } @media (hover: none) { flex-wrap: wrap } }',
    ],
    [
      'a requirement in a list that includes the trigger',
      '.a { @media (hover: hover) { display: flex } @media print, (hover: hover) { flex-wrap: wrap } }',
    ],
    [
      'the same container query',
      '.a { @container card (width > 40em) { display: flex; flex-wrap: wrap } }',
    ],
    [
      'the same independent `@supports` test',
      '.a { @supports (display: grid) { display: flex } @supports (display:grid) { flex-wrap: wrap } }',
    ],
  ])('covers %s', (_description, css) => {
    expect(getPairCoverage({ css })).toBe('covered');
  });

  it.each([
    [
      'a requirement only at some widths',
      '.a { display: flex; @media (min-width: 40em) { flex-wrap: wrap } }',
    ],
    [
      'a requirement only outside some widths',
      '.a { display: flex; @media not all and (min-width: 40em) { flex-wrap: wrap } }',
    ],
    [
      'a requirement only with hover',
      '.a { display: flex; @media (hover: hover) { flex-wrap: wrap } }',
    ],
    [
      'a requirement narrowed by hover inside the shared condition',
      '.a { @media (min-width: 40em) { display: flex; @media (hover: hover) { flex-wrap: wrap } } }',
    ],
    [
      'a trigger with an independent condition and a requirement with hover',
      '.a { @media screen { display: flex } @media (hover: hover) { flex-wrap: wrap } }',
    ],
    [
      'a container query that is not the same container',
      '.a { display: flex; @container card (width > 40em) { flex-wrap: wrap } }',
    ],
  ])('does not cover %s', (_description, css) => {
    expect(getPairCoverage({ css })).toBe('not-covered');
  });

  it.each([
    [
      'ranges that may together allow every width',
      '.a { display: flex; @media (width < 40em) { flex-wrap: wrap } @media (width >= 40em) { flex-wrap: wrap } }',
    ],
    [
      'a requirement range that may include the trigger range',
      '.a { @media (min-width: 60em) { display: flex } @media (min-width: 40em) { flex-wrap: wrap } }',
    ],
    [
      'a requirement in a condition it cannot read',
      '.a { display: flex; @media (--wide) { flex-wrap: wrap } }',
    ],
    [
      'a trigger in a condition it cannot read, which may require hover',
      '@media (--can-hover) { .a { display: flex; @media (hover: hover) { flex-wrap: wrap } } }',
    ],
  ])('is unknown with %s', (_description, css) => {
    expect(getPairCoverage({ css })).toBe('unknown');
  });

  it('is unknown with SCSS interpolation in the requirement', () => {
    expect(
      getPairCoverage({
        css: '.a { display: flex; @media #{$wide} { flex-wrap: wrap } }',
        parser: scss.parse,
      }),
    ).toBe('unknown');
  });

  it('is unknown past the limit on independent parts', () => {
    const widths = Array.from({ length: 13 }, (_value, index) => index + 1);
    const css = widths.reduceRight(
      (inner, width) => `@media (min-width: ${width}em) { ${inner} }`,
      '.a { display: flex; @media (hover: hover) { flex-wrap: wrap } }',
    );

    expect(getPairCoverage({ css })).toBe('unknown');
    expect(
      getPairCoverage({
        css: css.replace(
          '@media (min-width: 13em) {',
          '@media (min-width: 12em) {',
        ),
      }),
    ).toBe('not-covered');
  });
});

describe('isCoveredOrUnknown', () => {
  function getRequirements(css: string) {
    const decls: Declaration[] = [];

    postcss.parse(css).walkDecls((decl) => {
      decls.push(decl);
    });

    const [trigger, ...requirements] = decls;

    if (!trigger) {
      throw new Error('Expected a trigger first');
    }

    return {
      condition: getCondition(trigger),
      requirements: requirements.map(getCondition),
    };
  }

  it('is false without requirements', () => {
    expect(isCoveredOrUnknown(getRequirements('.a { display: flex }'))).toBe(
      false,
    );
  });

  it('is true when a requirement covers the trigger', () => {
    expect(
      isCoveredOrUnknown(
        getRequirements('.a { display: flex; flex-wrap: wrap }'),
      ),
    ).toBe(true);
  });

  it('is true when coverage is unknown', () => {
    expect(
      isCoveredOrUnknown(
        getRequirements(
          '.a { display: flex; @media (--wide) { flex-wrap: wrap } }',
        ),
      ),
    ).toBe(true);
  });

  it('is false when no requirement covers the trigger', () => {
    expect(
      isCoveredOrUnknown(
        getRequirements(
          '.a { display: flex; @media print { flex-wrap: wrap } }',
        ),
      ),
    ).toBe(false);
  });
});

describe('findSharedCondition', () => {
  const under = { feature: 'forced-colors', value: 'active' } satisfies Guard;

  function findCondition(css: string) {
    const decls: Declaration[] = [];

    postcss.parse(css).walkDecls((decl) => {
      decls.push(decl);
    });

    const [first, second] = decls;

    if (!first || !second) {
      throw new Error('Expected two declarations');
    }

    return {
      narrower: getCondition(second),
      shared: findSharedCondition({
        conditions: [getCondition(first), getCondition(second)],
        under,
      }),
    };
  }

  it('gives the narrower condition, limited to `under`', () => {
    const { narrower, shared } = findCondition(
      '.a { top: 0; @media (min-width: 40em) { left: 0 } }',
    );

    expect(shared).toEqual({
      kind: 'and',
      operands: [
        narrower,
        { feature: 'forced-colors', kind: 'feature', value: 'active' },
      ],
    });
  });

  it('gives nothing for conditions that may never apply together', () => {
    const { shared } = findCondition(
      '.a { @media (width < 30em) { top: 0 } @media (width > 60em) { left: 0 } }',
    );

    expect(shared).toBeUndefined();
  });
});
