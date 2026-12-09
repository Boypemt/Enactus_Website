/**
 * The pieces the projects list is built from: the media box that stands in
 * for a photo nobody has sent yet, and the card that carries one project.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import ProjectCard from '../../src/components/sections/ProjectCard.astro';
import ProjectFacts from '../../src/components/sections/ProjectFacts.astro';
import ProjectList from '../../src/components/sections/ProjectList.astro';
import MediaBox from '../../src/components/ui/MediaBox.astro';
import type { Locale } from '../../src/i18n/utils';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';
import type { Project } from '../../src/lib/content';
import { projectFor } from './content-fixtures';
import leaf from './fixtures/leaf.png';

const container = await AstroContainer.create();

const url = (locale: Locale): string =>
  locale === 'th' ? 'https://example.com/projects' : 'https://example.com/en/projects';

const render = async (
  Component: Parameters<AstroContainer['renderToString']>[0],
  locale: Locale,
  props: Record<string, unknown>,
): Promise<string> =>
  container.renderToString(Component, { props, request: new Request(url(locale)) });

const whywaste = (locale: Locale): Project => projectFor('whywaste', locale);

describe('MediaBox', () => {
  it('shows the photo when there is one', async () => {
    const html = await container.renderToString(MediaBox, {
      props: { image: { src: leaf, alt: 'จานจากใบไม้' } },
    });

    expect(html).toContain('<img');
    expect(html).toContain('จานจากใบไม้');
    expect(html).not.toContain('bg-forest');
  });

  /**
   * Golden rule 1 forbids filler, and this is not filler: it is the site's
   * own leaf on its own green, drawn whole so it reads as a choice rather
   * than as an image that failed to load.
   */
  it('falls back to the forest panel with the whole leaf, not a broken box', async () => {
    const html = await container.renderToString(MediaBox, { props: {} });

    expect(html).toContain('bg-forest');
    expect(html).toContain('<svg');
    expect(html).not.toContain('<img');
    expect(html.toLowerCase()).not.toContain('coming soon');
  });

  it('keeps a shape either way, so nothing jumps when the photos arrive', async () => {
    const withPhoto = await container.renderToString(MediaBox, {
      props: { image: { src: leaf, alt: 'จาน' } },
    });
    const without = await container.renderToString(MediaBox, { props: {} });

    expect(withPhoto).toContain('aspect-video');
    expect(without).toContain('aspect-video');
  });

  it('takes another ratio', async () => {
    expect(
      await container.renderToString(MediaBox, { props: { ratio: 'square' } }),
    ).toContain('aspect-square');
  });
});

describe('ProjectCard', () => {
  it('shows the project in the language of the path', async () => {
    const project = whywaste('th');
    const html = await render(ProjectCard, 'th', { project });

    expect(html).toContain(project.title);
    expect(html).toContain(project.summary);
    expect(html).toContain(project.community.name);
    expect(html).toContain(project.year);
    expect(html).toContain(th['project.status.active']);
  });

  it('shows the English project with the English labels', async () => {
    const project = whywaste('en');
    const html = await render(ProjectCard, 'en', { project });

    expect(html).toContain(project.year);
    expect(html).toContain(en['project.status.active']);
    expect(html).not.toContain(th['project.status.active']);
  });

  it('dates the project in the reader’s own era', async () => {
    expect(whywaste('th').year).toBe('2568');
    expect(whywaste('en').year).toBe('2025');
  });

  it('links to the project’s own page, localised', async () => {
    expect(await render(ProjectCard, 'th', { project: whywaste('th') })).toContain(
      'href="/projects/whywaste"',
    );
    expect(await render(ProjectCard, 'en', { project: whywaste('en') })).toContain(
      'href="/en/projects/whywaste"',
    );
  });

  /** Card's stretched link: a list of ten projects is ten tab stops. */
  it('costs one tab stop', async () => {
    const html = await render(ProjectCard, 'th', { project: whywaste('th') });

    expect(html.match(/<a /g) ?? []).toHaveLength(1);
  });

  it('names the status in words, never by colour alone', async () => {
    const project = whywaste('th');

    for (const [status, key] of [
      ['active', 'project.status.active'],
      ['completed', 'project.status.completed'],
      ['planned', 'project.status.planned'],
    ] as const) {
      const html = await render(ProjectCard, 'th', {
        project: { ...project, status },
      });
      expect(html, status).toContain(th[key]);
    }
  });

  it('puts its title at level 2 in the list, and takes another level', async () => {
    const project = whywaste('th');

    expect(await render(ProjectCard, 'th', { project })).toContain('<h2');
    expect(await render(ProjectCard, 'th', { project, titleLevel: 3 })).toContain('<h3');
  });

  it('takes the feature size for a list with one project in it', async () => {
    const project = whywaste('th');

    expect(await render(ProjectCard, 'th', { project, size: 'feature' })).toContain(
      'md:flex-row',
    );
    expect(await render(ProjectCard, 'th', { project })).not.toContain('md:flex-row');
  });

  it('shows the leaf panel while the project has no photo', async () => {
    const html = await render(ProjectCard, 'th', { project: whywaste('th') });

    expect(whywaste('th').images).toBeUndefined();
    expect(html).toContain('bg-forest');
  });
});

describe('ProjectList', () => {
  /** Copies of the one real project, which is all the layout cares about. */
  const many = (count: number): Project[] =>
    Array.from({ length: count }, (_, index) => ({
      ...whywaste('th'),
      slug: `project-${index}`,
      title: `โครงการที่ ${index + 1}`,
    }));

  it('renders nothing at all when there are no projects', async () => {
    const html = await render(ProjectList, 'th', { projects: [] });

    expect(html.trim()).toBe('');
    expect(html.toLowerCase()).not.toContain('coming soon');
  });

  it('gives a short list the full measure, one project to a row', async () => {
    for (const count of [1, 2]) {
      const html = await render(ProjectList, 'th', { projects: many(count) });

      expect(html, String(count)).toContain('md:flex-row');
      expect(html, String(count)).not.toContain('md:grid-cols-2');
    }
  });

  it('switches to two columns from the third project', async () => {
    const html = await render(ProjectList, 'th', { projects: many(3) });

    expect(html).toContain('md:grid-cols-2');
    expect(html).not.toContain('md:flex-row');
  });

  it('shows every project, in the order it was given them', async () => {
    const projects = many(3);
    const html = await render(ProjectList, 'th', { projects });

    const positions = projects.map((project) => html.indexOf(project.title));
    expect(positions.every((at) => at >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it('is a list, so a screen reader counts the projects before reading one', async () => {
    const html = await render(ProjectList, 'th', { projects: many(3) });

    // One <li> per project. The badges inside a card are a list of their
    // own, so the outer items are counted by the class the list gives them.
    expect(html).toContain('<ul');
    expect(html.split('<li class="flex">').length - 1).toBe(3);
  });
});

describe('ProjectFacts', () => {
  it('labels all four facts, in the language of the path', async () => {
    const project = whywaste('th');
    const html = await render(ProjectFacts, 'th', { project });

    for (const key of [
      'project.year',
      'project.community',
      'project.province',
      'project.status',
    ] as const) {
      expect(html, key).toContain(th[key]);
    }

    expect(html).toContain(project.year);
    expect(html).toContain(project.community.name);
    expect(html).toContain(project.community.province);
    expect(html).toContain(th['project.status.active']);
  });

  it('uses the English labels under /en/', async () => {
    const html = await render(ProjectFacts, 'en', { project: whywaste('en') });

    expect(html).toContain(en['project.year']);
    expect(html).toContain(en['project.status.active']);
    expect(html).not.toContain(th['project.year']);
  });

  /** "active" is a value in a file; a reader is shown a word they can read. */
  it('never shows the raw status value', async () => {
    const html = await render(ProjectFacts, 'th', { project: whywaste('th') });

    expect(html).not.toContain('>active<');
  });

  it('pairs every label with its value as a description list', async () => {
    const html = await render(ProjectFacts, 'th', { project: whywaste('th') });

    expect(html).toContain('<dl');
    expect(html.split('<dt').length - 1).toBe(4);
    expect(html.split('<dd').length - 1).toBe(4);
  });

  it('takes the tone the page gives it', async () => {
    const project = whywaste('th');

    expect(await render(ProjectFacts, 'th', { project, tone: 'paper' })).toContain(
      'bg-paper',
    );
    expect(await render(ProjectFacts, 'th', { project, tone: 'mist' })).toContain(
      'bg-mist',
    );
  });
});
