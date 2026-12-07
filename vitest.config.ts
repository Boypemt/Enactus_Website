/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig reuses the project's astro.config.mjs, so tests see the same
// Tailwind plugin, aliases and TypeScript settings as the real build.
export default getViteConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    globals: false,
  },
});
