// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // TODO: change to the real domain once the team has one (currently the Vercel placeholder).
  site: 'https://enactus-cmu.vercel.app',
  output: 'static',
  trailingSlash: 'never',
});
