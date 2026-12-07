/**
 * Conventional Commits, with the scopes from CLAUDE.md.
 * Example: feat(ui): add Button component with variants
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      [
        'app',
        'ui',
        'layout',
        'sections',
        'content',
        'i18n',
        'seo',
        'ci',
        'deps',
        'docs',
        'lib',
        'test',
      ],
    ],
  },
};
