#!/usr/bin/env node
/**
 * Run the site check, optionally against a deployed URL.
 *
 *   node scripts/site-check.mjs                       # build and preview locally
 *   node scripts/site-check.mjs https://x.vercel.app  # check a deployment
 *
 * This wrapper exists because PowerShell has no `VAR=x command` syntax, so
 * `BASE_URL=... playwright test` cannot be written in package.json and work on
 * every machine the team uses.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configPath = path.join('tests', 'e2e', 'playwright.config.ts');

const args = process.argv.slice(2);
const urlArg = args.find((arg) => !arg.startsWith('-'));
const passThrough = args.filter((arg) => arg !== urlArg);

const env = { ...process.env };

if (urlArg) {
  let parsed;
  try {
    parsed = new URL(urlArg);
  } catch {
    console.error(`Not a URL: ${urlArg}`);
    console.error('Usage: npm run site:check:url -- https://your-deployment.vercel.app');
    process.exit(2);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    console.error(`Expected an http or https URL, got: ${urlArg}`);
    process.exit(2);
  }
  // Trailing slashes would double up when Playwright joins a route onto it.
  env.BASE_URL = parsed.origin + parsed.pathname.replace(/\/+$/, '');
  console.log(`Checking ${env.BASE_URL}`);
} else {
  delete env.BASE_URL;
  console.log('Checking a local build (npm run build && npm run preview)');
}

// Run Playwright's own CLI with this Node, rather than shelling out to npx:
// on Windows, spawning npx.cmd without a shell fails with EINVAL, and going
// through a shell would mean quoting arguments by hand.
const require = createRequire(import.meta.url);
const playwrightCli = require.resolve('@playwright/test/cli');

const child = spawn(
  process.execPath,
  [playwrightCli, 'test', '--config', configPath, ...passThrough],
  { cwd: repoRoot, env, stdio: 'inherit' },
);

child.on('error', (error) => {
  console.error(error.message);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    console.error(`Playwright was stopped by ${signal}`);
    process.exit(1);
  }
  process.exit(code ?? 1);
});
