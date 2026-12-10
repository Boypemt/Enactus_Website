// @ts-check
import eslint from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import globals from 'globals';

// A raw hex colour: 3, 4, 6 or 8 hex digits, not part of a longer word.
const HEX_COLOUR = String.raw`#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9A-Za-z_-])`;

// An arbitrary Tailwind value: the `-[` that opens `mt-[37px]`, `text-[#123456]`
// or `w-[calc(100%-2rem)]`.
const ARBITRARY_VALUE = String.raw`-\[`;

const HEX_MESSAGE =
  'No raw hex colours in components (CLAUDE.md golden rule 4). Use a colour token from @theme in src/styles/global.css, and add a token there if one is genuinely missing.';
const ARBITRARY_MESSAGE =
  'No arbitrary Tailwind values in components (CLAUDE.md golden rule 4), e.g. text-[#123456] or mt-[37px]. Use a token from @theme in src/styles/global.css, or add one there.';

export default defineConfig([
  // The gitignored output directories, as listed in .gitignore. `site-check/**`
  // is anchored there as `/site-check/`, so it is the run's report and
  // screenshots at the repo root, not the tracked helpers in
  // tests/e2e/site-check/.
  globalIgnores([
    'dist/**',
    '.astro/**',
    'coverage/**',
    '.vercel/**',
    'playwright-report/**',
    'test-results/**',
    'site-check/**',
    'lighthouse-report/**',
    '.lighthouseci/**',
  ]),

  eslint.configs.recommended,

  // typescript-eslint strict, as agreed in CLAUDE.md.
  tseslint.configs.strict,

  // Astro components, plus the official jsx-a11y rules for Astro templates.
  astro.configs['flat/recommended'],
  astro.configs['flat/jsx-a11y-recommended'],

  {
    name: 'enactus/node-scripts',
    files: ['*.{js,mjs,cjs}', 'scripts/**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },

  // Golden rule 4, "tokens only", as lint. It reads string and template
  // literals, which is where Tailwind class lists and inline styles live.
  // src/styles is deliberately not listed: that is where the tokens are
  // defined.
  //
  // Known edge case: an id anchor whose fragment happens to be hex, such as
  // href="#abc", also matches HEX_COLOUR. Rename the id, or disable the rule
  // on that one line with a comment saying why.
  {
    name: 'enactus/tokens-only',
    files: [
      'src/components/**/*.{astro,ts}',
      'src/pages/**/*.{astro,ts}',
      'src/layouts/**/*.{astro,ts}',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=/${HEX_COLOUR}/]`, message: HEX_MESSAGE },
        { selector: `TemplateElement[value.raw=/${HEX_COLOUR}/]`, message: HEX_MESSAGE },
        { selector: `Literal[value=/${ARBITRARY_VALUE}/]`, message: ARBITRARY_MESSAGE },
        {
          selector: `TemplateElement[value.raw=/${ARBITRARY_VALUE}/]`,
          message: ARBITRARY_MESSAGE,
        },
      ],
    },
  },

  {
    name: 'enactus/disable-type-aware-on-config',
    files: ['*.config.{js,mjs,ts}', 'scripts/**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.disableTypeChecked],
  },
]);
