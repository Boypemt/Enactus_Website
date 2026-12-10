/**
 * A sweep of everything under src/content for the things golden rule 1
 * forbids: filler, half-finished notes, and values that are present but say
 * nothing.
 *
 * The schemas already refuse an empty string where `.min(1)` is set, and the
 * query helpers already drop an absent field. This is the belt to that
 * braces: it reads the files as text and as data, so it catches a placeholder
 * that is perfectly valid to zod — "TODO", "ยังไม่ระบุ", a dash standing in
 * for a value — and it covers any field a future schema forgets to constrain.
 */
import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { locales } from '../../src/i18n/utils';
import { contentDir } from './content-fixtures';

/** Every file under src/content, as a path relative to it. */
function contentFiles(dir = contentDir, prefix = ''): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const relative = prefix === '' ? entry.name : `${prefix}/${entry.name}`;
    return entry.isDirectory()
      ? contentFiles(path.join(dir, entry.name), relative)
      : [relative];
  });
}

const files = contentFiles();
const jsonFiles = files.filter((file) => file.endsWith('.json'));
const markdownFiles = files.filter((file) => file.endsWith('.md'));

const read = (file: string): string =>
  fs.readFileSync(path.join(contentDir, file), 'utf8');

/** Every string in a parsed JSON value, with the path it was found at. */
function strings(value: unknown, at = ''): { at: string; text: string }[] {
  if (typeof value === 'string') return [{ at, text: value }];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => strings(item, `${at}[${index}]`));
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      strings(child, at === '' ? key : `${at}.${key}`),
    );
  }
  return [];
}

/**
 * Text that must never reach a reader. "เร็ว ๆ นี้" is "coming soon"; the
 * ⚠️ TEAM marker belongs in docs/CONTENT.md and never in the data, because
 * its whole point is that the value is not confirmed yet.
 */
const PLACEHOLDERS: { label: string; pattern: RegExp }[] = [
  { label: 'lorem ipsum filler', pattern: /lorem\s+ipsum|\blorem\b/i },
  { label: 'a TODO note', pattern: /\bTODO\b/ },
  { label: 'a FIXME note', pattern: /\bFIXME\b/ },
  { label: 'TBD', pattern: /\bTBD\b/ },
  { label: 'XXX', pattern: /\bXXX\b/ },
  { label: 'the word undefined', pattern: /\bundefined\b/ },
  { label: 'NaN', pattern: /\bNaN\b/ },
  { label: '"coming soon"', pattern: /coming soon|เร็ว\s*ๆ\s*นี้/i },
  { label: 'a ⚠️ TEAM marker', pattern: /⚠️|\bTEAM:/ },
  { label: 'an example.com placeholder', pattern: /example\.(com|org|net)/i },
  { label: 'a placeholder link', pattern: /\bhref="#"|\byour-\w+-here\b/i },
];

/** A value that is present but says nothing. */
const SAYS_NOTHING = /^[\s\-–—.·•_?*]*$/;

describe('the content files', () => {
  it('has content to scan at all, so a silent pass means something', () => {
    expect(jsonFiles.length).toBeGreaterThan(0);
    expect(markdownFiles.length).toBeGreaterThan(0);
  });

  it('holds only the JSON and markdown the collections load', () => {
    for (const file of files) {
      expect(file.endsWith('.json') || file.endsWith('.md'), file).toBe(true);
    }
  });

  it('has no empty or blank value anywhere', () => {
    for (const file of jsonFiles) {
      for (const { at, text } of strings(JSON.parse(read(file)))) {
        // Absent is the way to say "we do not know this" (golden rule 1).
        // A key that is present must carry something real.
        expect(SAYS_NOTHING.test(text), `${file} → ${at}: "${text}"`).toBe(false);
      }
    }
  });

  it('has no null standing in for a missing value', () => {
    for (const file of jsonFiles) {
      expect(read(file), file).not.toMatch(/:\s*null\b/);
    }
  });

  it('has no placeholder text in any JSON value', () => {
    for (const file of jsonFiles) {
      for (const { at, text } of strings(JSON.parse(read(file)))) {
        for (const { label, pattern } of PLACEHOLDERS) {
          expect(pattern.test(text), `${file} → ${at} contains ${label}: "${text}"`).toBe(
            false,
          );
        }
      }
    }
  });

  it('has no placeholder text in any markdown file', () => {
    for (const file of markdownFiles) {
      const text = read(file);
      for (const { label, pattern } of PLACEHOLDERS) {
        expect(pattern.test(text), `${file} contains ${label}`).toBe(false);
      }
    }
  });

  it('has no blank frontmatter value in any markdown file', () => {
    for (const file of markdownFiles) {
      for (const line of read(file).split('\n')) {
        const match = /^(\s*)([A-Za-z][A-Za-z0-9_]*):[ ]*(.*)$/.exec(line);
        if (!match) continue;
        const value = match[3].replace(/^['"]|['"]$/g, '');
        // A key with nothing after it opens a nested block, which is fine.
        if (value === '') continue;
        expect(SAYS_NOTHING.test(value), `${file} → ${match[2]}: "${value}"`).toBe(false);
      }
    }
  });

  it('links to nothing over plain http', () => {
    for (const file of files) {
      expect(read(file), file).not.toMatch(/http:\/\//);
    }
  });

  it('is named the way the collections expect', () => {
    // The loaders build an entry id out of the filename, so a name that
    // does not match is a file no page can reach (src/content.config.ts).
    const award = /^awards\/[a-z0-9-]+\.json$/;
    const project = new RegExp(`^projects/[a-z0-9-]+\\.(${locales.join('|')})\\.md$`);
    const own = ['sources.json', 'timeline.json'];

    for (const file of own) expect(files, file).toContain(file);
    for (const file of files) {
      if (own.includes(file)) continue;
      expect(award.test(file) || project.test(file), file).toBe(true);
    }

    // And there is at least one of each, so a silent pass means something.
    expect(files.filter((file) => award.test(file)).length).toBeGreaterThan(0);
    expect(files.filter((file) => project.test(file)).length).toBeGreaterThan(0);
  });
});
