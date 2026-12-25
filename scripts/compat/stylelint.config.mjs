// Copied into each test project, so it loads the plugin and parsers by name, as users do
export default {
  extends: ['stylelint-plugin-defensive-css/configs/strict'],
  overrides: [
    { customSyntax: 'postcss-scss', files: ['**/*.scss'] },
    { customSyntax: 'postcss-less', files: ['**/*.less'] },
  ],
};
