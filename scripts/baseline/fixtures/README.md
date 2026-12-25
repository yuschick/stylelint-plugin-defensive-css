# Real-world fixtures

Published stylesheets that the real-world and performance parts of `npm run baseline` lint. Each file is copied unchanged from the package on npm, with the package's license beside it. Every package is MIT-licensed.

| Folder              | Package                | Version | Files                                                 |
| :------------------ | :--------------------- | :------ | :---------------------------------------------------- |
| `bootstrap/`        | `bootstrap`            | 5.3.9   | `dist/css/bootstrap.css`, and every file in `scss/`   |
| `open-props/`       | `open-props`           | 1.7.23  | `open-props.min.css`                                  |
| `pico/`             | `@picocss/pico`        | 2.1.1   | `css/pico.css`                                        |
| `modern-normalize/` | `modern-normalize`     | 3.0.1   | `modern-normalize.css`                                |

Changing a file or a version changes what every baseline measures, so record the older versions again afterwards.
