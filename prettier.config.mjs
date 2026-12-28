/** @type {import('prettier').Config} */
const config = {
  singleQuote: true,
  overrides: [
    {
      // CSS examples use the double quotes Stylelint's standard config and
      // the plugin's own fixes write
      files: [
        'README.md',
        'docs/{guides,migrations}/*.md',
        'skills/**/*.md',
        'src/rules/*/README.md',
      ],
      options: { singleQuote: false },
    },
  ],
};

export default config;
