// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import globals from 'globals';

export default tseslint.config(
  {
    name: 'enactus/ignores',
    ignores: [
      'dist/**',
      '.astro/**',
      'node_modules/**',
      'coverage/**',
      '.vercel/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },

  eslint.configs.recommended,

  // typescript-eslint strict, as agreed in CLAUDE.md.
  ...tseslint.configs.strict,

  // Astro components, plus the official jsx-a11y rules for Astro templates.
  ...astro.configs['flat/recommended'],
  ...astro.configs['flat/jsx-a11y-recommended'],

  {
    name: 'enactus/node-scripts',
    files: ['*.{js,mjs,cjs}', 'scripts/**/*.{js,mjs,cjs}'],
    languageOptions: {
      globals: globals.node,
    },
  },

  {
    name: 'enactus/disable-type-aware-on-config',
    files: ['*.config.{js,mjs,ts}', 'scripts/**'],
    ...tseslint.configs.disableTypeChecked,
  },
);
