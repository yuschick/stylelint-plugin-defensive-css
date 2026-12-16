# Changelog

All notable changes to this project will be documented in this file.

## [2.10.1](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.10.0...v2.10.1) (2026-12-16)

### Bug Fixes

* **no-list-style-none:** only report when list-style-type resolves to none ([354f031](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/354f03135f7f7a6e9e1efe7abf37face4eae6b95)), closes [#250](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/250)
* **require-dynamic-viewport-height:** allow static viewport fallbacks ([2ee07f4](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/2ee07f417ccb34eb4a115dea9847729d76880fb4)), closes [#250](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/250)
* **require-dynamic-viewport-height:** stop validating min-* sizes by default ([57c5c7c](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/57c5c7c71b9eec8792e3a53ee8cff436774ba15d)), closes [#250](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/250)
* **require-grid-minmax:** allow nested functions inside minmax() and fit-content() ([a08f5ab](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/a08f5ab3b5c88c1bb8a634421b3a7eca7441f8a9))
* **require-named-grid-lines:** allow subgrid track templates ([e167c95](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/e167c9530a6fd45ba03b1fb1404b23504690ce9a))

## [2.10.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.9.7...v2.10.0) (2026-11-09)

### Features

* support stylelint v18 ([dd86b0d](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/dd86b0d2b8ae33ffba0cddc738ee19079d6246ae)), closes [#240](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/240)

## [2.9.7](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.9.6...v2.9.7) (2026-09-06)

### Bug Fixes

* releaseit config ([24daca3](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/24daca3c0af52be234f4c63bd33e137fd6c565d5))
* require-grid-minmax to escape values within minmax functions ([0bcdc17](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/0bcdc17c571fc0df08c4e07f7d1c4cb608cf12f0))

## [2.9.6](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.9.5...v2.9.6) (2026-08-03)

### Bug Fixes

* grid minmax to ignore subgrid ([c5554a5](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/c5554a5a685dd438451bdde490e13b40da3f4174))

## [2.9.5](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.9.4...v2.9.5) (2026-08-03)

### Bug Fixes

* move postcss selector parser to dependencies ([a2bd54e](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/a2bd54e7c229d0c64ef81af43dfda2705014c018))

## [2.9.4](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.9.3...v2.9.4) (2026-07-15)

### Bug Fixes

* Ignore Custom Properties in Font Fallback Rule ([#208](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/208)) ([b26bc29](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/b26bc29b380a43e0f827726e3ff606a68fc8cc32))
* release it config for oicd auth ([#202](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/202)) ([57e5bc2](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/57e5bc2cfa2d79b135bf9065f5b50f0f78c32b9b))

### Documentation

* update minmax docs ([1c5e66c](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/1c5e66c95555d1a4fc63e1f781432d1dd89e01b7))

## [2.9.3](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.9.2...v2.9.3) (2026-05-22)

### Bug Fixes

* convert npm publish to attempt oicd publish ([#200](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/200)) ([acd316b](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/acd316b3dfc4983b0cc9aa5dfc632510bf2241ef))
* require pure selectors and keyframes false positives ([f63b3a9](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/f63b3a92f9a82ddf94f3df091e6f0f4b74dfe1ce))

## [2.9.2](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.9.1...v2.9.2) (2026-05-13)

### Bug Fixes

* support css nesting within require pure selector rule ([9a7d51e](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/9a7d51e52d5bac5013bc4ae06839cbc6bc090a32))

## [2.9.1](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.9.0...v2.9.1) (2026-04-18)

### Bug Fixes

* reset dependencies ([c0bf970](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/c0bf970c4cda1688013a020e26af80095de33096))
* system font fallback to ignore font-face delcarations ([8dd275b](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/8dd275b1d6df46473dba8501cd204b2091c673c8))

## [2.9.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.8.1...v2.9.0) (2026-04-09)

### Features

* add font-family fallback rule ([c54c8ba](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/c54c8ba217c87c10a428d77adf2eca24793bdd1d))
* add no-user-select-none rule to all three preset configs ([1587ef5](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/1587ef5ee6bba94ee64eefbb010570e313e3312d))
* add require-forced-colors-focus to recommended, accessibility and strict presets ([c88ecb9](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/c88ecb9cb530593ddf73d850cf0f40c1bcab8097))
* add require-system-font-fallback rule to recommended and strict configs ([24dbf1f](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/24dbf1f517de95a5b5247e6aecadbdabd4dbaae2))
* added no-unsafe-clamp-font-size to accessibility, recommended and strict presets ([63cd218](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/63cd21834bbee9aa3193ccc776218bcd5f06f827))
* create no-unsafe-clamp-font-size rule ([9e352a5](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/9e352a53cf723d1de3077630b4281c08d720f9a2))
* create no-user-select-none rule ([c826f15](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/c826f159673e2a9c5e9689dc63570385f4ba6968))
* create require-forced-colors-focus rule ([9979322](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/997932239b0237479be89649c64cdaca6c8014ae))

### Bug Fixes

* minor issues with configs and rules ([0ebcb62](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/0ebcb62c0cc1bf20f1eefe9a358d284bcd932d85))
* typo in noUnsafeWillChange rule ([6d53c9b](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/6d53c9be61666bce50214200db58ee0417ecbe84))

### Documentation

* add docs for no-user-select-none rule ([4845326](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/4845326e575cef120b755924fb5c64edc276916c))
* add documentation for the no-unsafe-clamp-font-size rule ([f659468](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/f65946846a703199d5ffd9d2421e6ceee0877a8d))
* add require-system-font-fallback documentation ([4a9fff2](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/4a9fff263fefc12e20b65af743af7adc178ac375))
* document the require-forced-colors-focus rule ([7f14043](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/7f1404322cdc2cad03d744aa21fd3881eb405ffc))
* update require-system-font-fallback description ([bdcc0c4](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/bdcc0c422cf57488c9691c47809ef2b43fc1c6b2))

## [2.8.1](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.8.0...v2.8.1) (2026-03-31)

### Bug Fixes

* non-type attribute selector combinations ([#174](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/174)) ([40bf633](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/40bf633c13ff6b819fffd8a76ebe32bf63e459f1))

### Documentation

* update require pure selectors documentation ([ca17580](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/ca1758043dc4fe238431fc3d56b450a8b1a49bd7))

## [2.8.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.7.0...v2.8.0) (2026-03-19)

### Features

* add require-pure-selectors to recommended and strict presets ([c8d7a3a](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/c8d7a3a12f4875bfbc9fd501f763381a0bfd5ca4))
* create new require-pure-selectors rule ([8e08aaa](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/8e08aaad6b9f998e8cd312191e035a529097331a))

### Bug Fixes

* tsdown externals array ([ce65b76](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/ce65b768736bf4b1b55fef6253c20f9d5ea2e62d))

### Documentation

* add documentation for the require-pure-selectors rule ([71579bd](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/71579bd79bd73c5583bec0a500fb689daf0160ae))

## [2.7.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.6.0...v2.7.0) (2026-03-17)

### Features

* setup new require-at-layer rule ([d5f97e9](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/d5f97e9489c7f1d886c3f2b567fd40703aa8bff7))

### Documentation

* add docs for new require-at-layer rule ([e395935](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/e395935919129ce4123a875ea11a4fdb4249cefb))

## [2.6.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.5.0...v2.6.0) (2026-02-22)

### Features

* improve flexibility and nuance of reduced-motion rule ([10d6d25](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/10d6d2575e7c0548a7bff0c8ffe52cd685d5dfcb))

### Bug Fixes

* recognize nowrap in flex-flow shorthand ([#153](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/153)) ([bdb9ca6](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/bdb9ca65d9040ee59de108331f6462d8159449e3))
* token usage in publish workflow ([#151](https://github.com/yuschick/stylelint-plugin-defensive-css/issues/151)) ([061a046](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/061a046f9bad5e404c4ed4e57094882abb79ce78))

## [2.5.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.4.2...v2.5.0) (2026-02-17)

### Features

* add no-unsafe-will-change rule ([305b725](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/305b725b520d8aa701d36fb15f816f564b2ee481))
* add no-unsafe-will-change to recommended and strict presets ([cf73d4e](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/cf73d4e605cf35219805053ccc59b7a5180bdc55))

### Bug Fixes

* add csstype to tsdown externals ([5545532](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/55455320250990829a7937797854ffcd86c0984b))

### Documentation

* add documentation for the no-unsafe-will-change rule ([64dbc12](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/64dbc1266b823560ff0deffe8819ba5e2ef177b3))

## [2.4.2](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.4.0...v2.4.2) (2026-02-10)

### Bug Fixes

* links in background-repeat and flex-wrapping meta ([2a3c617](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/2a3c6177ac5feb713cb118573567ea318c6cfae4))

## [2.4.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.3.0...v2.4.0) (2026-02-08)

### Features

* add accessibility config preset ([10d9be7](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/10d9be7c566eead7cf268bc97acf9d7293294e84))
* add new require-dynamic-viewport-height rule ([582f105](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/582f105c7cb772a9d9403a728414163c8bbd43c5))
* add require-dynamic-viewport-height rule to recommended and strict configs ([18fb7a9](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/18fb7a9cb67d0a927dcbb41f445178849abc4b05))

### Bug Fixes

* expose accessibility config from package ([d0321ae](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/d0321ae52394c25c21b3c8b45f783518bc236c4f))
* secondary option validation ([6094de3](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/6094de32a1b548ee67ce0df0c700ffa0bb81d329))
* typo in warning message ([6b409e1](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/6b409e1ee0d6967bd4ae4976e7fd574a4b427799))

### Documentation

* updates docs with require-dynamic-viewport-height details ([39a6837](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/39a68372d14efd6ffca833188e7096d6b1be58e2))

## [2.3.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.1.1...v2.3.0) (2026-02-07)

### Features

* add secondary severity option to all rules ([0140cd6](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/0140cd613438f9a0701ac1962be15276bc960222))
* extend severity levels to each rule options ([13f7893](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/13f7893ea812f86a577f739bdacaeb16775419b1))
* setup base rule ofr no-fixed-sizes ([31ad96b](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/31ad96ba2d215c9b2139dc58aec03c357e0eebc0))

### Bug Fixes

* failing tests ([72591f5](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/72591f50cefc2a3b7603e0f48402e47810274542))

### Documentation

* clean up formatting ([5e7862e](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/5e7862e1b886a79e1dfb05654317ed31a14fdb16))
* create documentation for the no-fixed-sizes rule ([8f076b8](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/8f076b85cfda3e042186f6d8f0a5184fd90e77df))
* fix light mode logo ([c17fde5](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/c17fde5c1951f70b991fcd21dc900c57a2779aa4))
* update severity options in docs and configs ([923f74f](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/923f74fb613a44a34a49786627f71c385e07f67c))

## [2.1.1](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.1.1-next.0...v2.1.1) (2026-02-03)

* create no-list-style-none rule ([deb8900](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/deb8900abfe4ef3ba9ba3a2706702755dfa50793))
* feat: add no-list-style-none rule to recommended and strict configs
* docs: add documentation for no-list-style-none rule to readme

## [2.0.0](https://github.com/yuschick/stylelint-plugin-defensive-css/compare/v2.0.0-next.7...v2.0.0) (2026-02-03)

### Features

* add require-prefers-reduced-motion rule ([deb8900](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/deb8900abfe4ef3ba9ba3a2706702755dfa50793))
* add strict preset ([f0dcd66](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/f0dcd662da523011514222feb896564230d8d5e6))
* add tsdown for build ([ef731ee](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/ef731ee4e596b8f3a6f0d754a98364159888835b))
* adds recommended config preset ([8fc334e](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/8fc334e328f548ee6b9997688916d0ca7a61c492))
* adds require focus visible rule ([27c6312](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/27c6312c97874dfa2cc6913071546ed9997f20b3))
* convert background repeat rule ([a4db634](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/a4db6343265b2073234d9930dff1e91a90022984))
* convert over require-flex-wrap rule ([910b098](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/910b0982a68afdfc37f2c833c21ee2bcee6e17c3))
* convert require-custom-property-fallback rule ([7af4ef2](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/7af4ef2b1884cdce158e8580cab51aa8d6607ebf))
* convert require-named-grid-lines rule ([a13b3e0](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/a13b3e05e0776c94570c07742372d89156e6014b))
* convert require-overscroll-behavior rule ([7c10626](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/7c10626f1b9422a645e7270b32beceeffc63fb69))
* convert require-scrollbar-gutter rule ([d0bd7a1](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/d0bd7a1262387c34c7c93cfddd08ab1ceb7cb748))
* initial v2 setup ([c4a20ad](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/c4a20ad11d8e79ce0d302cf7b4fcd088f4d0f1d1))

### Bug Fixes

* add greater edge case coverage to reduce motion rule ([8c00dd2](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/8c00dd2ac8f219708f1e65e8eb89f4198cb37328))
* meta imports in test file ([026e8e2](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/026e8e2fe57234f379861206d1494adee237700e))
* meta imports in test files ([b8fbeb3](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/b8fbeb3461eaf0326d2d85229165786ad2d1b1d9))
* readme badge ([af4972c](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/af4972cca7373bf56b171808138d6415f7e9151b))
* rules to use meta file and build step ([55cd896](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/55cd896747de5034e6d6313900c58b1b690e1374))

### Documentation

* add dividers ([0a98593](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/0a98593cd3892cb016bfc7e1e320550e7981b694))
* add heading to examples ([649337f](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/649337f3a7fee56765ca688e5f39a6887248b56d))
* add npm downloads badge ([1e4a220](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/1e4a220812274d7dfbd317905514d5264996baaa))
* add sponsor button to bottom of readme ([b4f5825](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/b4f5825d7df78db5e05c9b30c02dfea1c6c5669d))
* adjust callout styles ([e649f72](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/e649f72bee84df94b5f7cd3f495a2fae068a53a4))
* adjust readme formatting ([9a0286b](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/9a0286b5c0cfc6a549495249bb14a2a36156396e))
* adjust table of contents ([dcf12fb](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/dcf12fbcd6206309bf12f4b5e9e3b32dca6e2c9e))
* begin readme documentation ([2c869b7](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/2c869b76e67d5d62c738a3d394247cbc6da51da3))
* first complete pass at readme ([05db2e2](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/05db2e2970a57e41057df64d8fe43c0663436a2b))
* fix callout styles ([b8a3208](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/b8a3208141748300f97675f3b59796bb807c7693))
* update documentation content ([78bcf09](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/78bcf09ae446dd46acd1a88444590019ccbd7057))
* update logos to webp ([517e036](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/517e03640e2d07f3ab6978cf68e3c5c6e3b5f51b))
* update strict code sample ([e6a87ba](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/e6a87ba65fc7c5e04b277fbfd0b0f27559784a8b))
* update tip to info ([e862646](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/e86264685f0d69aa37715a19a47854f247f28923))
* updates docs with new config ([f7c6de1](https://github.com/yuschick/stylelint-plugin-defensive-css/commit/f7c6de18dca9701a0d83172381eb106ede32cbc0))
