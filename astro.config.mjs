// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // TODO: change to the real domain once the team has one (currently the Vercel placeholder).
  site: 'https://enactus-cmu.vercel.app',
  output: 'static',
  trailingSlash: 'never',

  /**
   * Thai is the site's language, so it is served from the root with no prefix
   * (`/about`) and English lives under `/en/` (`/en/about`). That is the
   * sitemap in docs/PROJECT_BRIEF.md, and it means every link the team has
   * ever shared keeps working.
   *
   * `prefixDefaultLocale: false` is what makes `/` Thai. Astro does not invent
   * the English routes from it: every page still needs a file in
   * `src/pages/en/`. What the config does give is `Astro.currentLocale` and
   * the locale-aware helpers, and it tells Astro which path segments are
   * locales rather than page names.
   *
   * src/i18n/utils.ts reads the locale from the URL rather than from
   * `Astro.currentLocale`, so the same function works in a unit test and in a
   * plain .ts file. See the comment there.
   */
  i18n: {
    defaultLocale: 'th',
    locales: ['th', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
