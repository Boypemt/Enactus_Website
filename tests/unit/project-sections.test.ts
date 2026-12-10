/**
 * The pieces the projects list is built from: the media box that stands in
 * for a photo nobody has sent yet, and the card that carries one project.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import ProjectCard from '../../src/components/sections/ProjectCard.astro';
import ProjectFacts from '../../src/components/sections/ProjectFacts.astro';
import ProjectGallery from '../../src/components/sections/ProjectGallery.astro';
import ProjectRecognition from '../../src/components/sections/ProjectRecognition.astro';
import ProjectResults from '../../src/components/sections/ProjectResults.astro';
import ProjectStory from '../../src/components/sections/ProjectStory.astro';
import ProjectList from '../../src/components/sections/ProjectList.astro';
import MediaBox from '../../src/components/ui/MediaBox.astro';
import type { Locale } from '../../src/i18n/utils';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';
import { projectBlocks } from '../../src/data/projects';
import type { Project } from '../../src/lib/content';
import { projectFor } from './content-fixtures';
import { STACKED_GAP, sideHeadingRows, TOP_MARGIN } from './side-heading-rows';
import ProjectBody from './fixtures/ProjectBody.astro';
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
  });

  it('shows the English project with the English labels', async () => {
    const project = whywaste('en');
    const html = await render(ProjectCard, 'en', { project, showStatus: true });

    expect(html).toContain(project.year);
    expect(html).toContain(en['project.status.active']);
    expect(html).not.toContain(th['project.status.active']);
  });

  /** CONTENT_GAPS.md item 15: the status is a guess, so it is not published. */
  it('shows no status while the flag is off', async () => {
    const html = await render(ProjectCard, 'th', { project: whywaste('th') });

    for (const key of [
      'project.status.active',
      'project.status.completed',
      'project.status.planned',
    ] as const) {
      expect(html, key).not.toContain(th[key]);
    }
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
        showStatus: true,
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
      'lg:flex-row',
    );
    expect(await render(ProjectCard, 'th', { project })).not.toContain('lg:flex-row');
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

      expect(html, String(count)).toContain('lg:flex-row');
      expect(html, String(count)).not.toContain('md:grid-cols-2');
    }
  });

  it('switches to two columns from the third project', async () => {
    const html = await render(ProjectList, 'th', { projects: many(3) });

    expect(html).toContain('md:grid-cols-2');
    expect(html).not.toContain('lg:flex-row');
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
  it('labels every fact, in the language of the path', async () => {
    const project = whywaste('th');
    const html = await render(ProjectFacts, 'th', { project, showStatus: true });

    for (const key of ['project.year', 'project.area', 'project.status'] as const) {
      expect(html, key).toContain(th[key]);
    }

    expect(html).toContain(project.year);
    expect(html).toContain(project.community.area);
    expect(html).toContain(th['project.status.active']);
  });

  /**
   * The row is three facts at most: the community's name is in the story
   * below, and the province is part of the one place line.
   */
  it('gives the place once, in short form, and leaves the name to the story', async () => {
    const project = whywaste('th');
    expect(project.community.area).toBe('อ.แม่ริม จ.เชียงใหม่');

    const html = await render(ProjectFacts, 'th', { project });

    expect(html).toContain('อ.แม่ริม จ.เชียงใหม่');
    expect(html).not.toContain(project.community.name);
    expect(html).not.toContain(project.community.district);
  });

  it('reads the short place in English under /en/', async () => {
    const project = whywaste('en');
    expect(project.community.area).toBe('Mae Rim, Chiang Mai');

    const html = await render(ProjectFacts, 'en', { project });
    expect(html).toContain('Mae Rim, Chiang Mai');
  });

  /** A long place is worse than none: the cell waits for a short form. */
  it('shows no place at all when the file has no short form', async () => {
    const project = whywaste('th');
    const html = await render(ProjectFacts, 'th', {
      project: { ...project, community: { ...project.community, area: undefined } },
    });

    expect(html).not.toContain(th['project.area']);
    expect(html).not.toContain(project.community.province);
    expect(html).toContain(th['project.year']);
  });

  it('uses the English labels under /en/', async () => {
    const html = await render(ProjectFacts, 'en', {
      project: whywaste('en'),
      showStatus: true,
    });

    expect(html).toContain(en['project.year']);
    expect(html).toContain(en['project.status.active']);
    expect(html).not.toContain(th['project.year']);
  });

  /** CONTENT_GAPS.md item 15: the status is a guess, so it is not published. */
  it('leaves the status out while the flag is off', async () => {
    const html = await render(ProjectFacts, 'th', { project: whywaste('th') });

    expect(html).not.toContain(th['project.status']);
    expect(html).not.toContain(th['project.status.active']);
    expect(html).toContain(th['project.year']);
  });

  /** "active" is a value in a file; a reader is shown a word they can read. */
  it('never shows the raw status value', async () => {
    const html = await render(ProjectFacts, 'th', {
      project: whywaste('th'),
      showStatus: true,
    });

    expect(html).not.toContain('>active<');
  });

  it('pairs every label with its value as a description list', async () => {
    const project = whywaste('th');
    const html = await render(ProjectFacts, 'th', { project, showStatus: true });

    expect(html).toContain('<dl');
    expect(html.split('<dt').length - 1).toBe(3);
    expect(html.split('<dd').length - 1).toBe(3);

    // One fewer pair when the status is hidden.
    const hidden = await render(ProjectFacts, 'th', { project });
    expect(hidden.split('<dt').length - 1).toBe(2);
  });

  /**
   * It sits in the hero now, so it brings no band and no colour of its own:
   * the yellow band owns both.
   */
  it('is a line inside another band, not a band of its own', async () => {
    const html = await render(ProjectFacts, 'th', { project: whywaste('th') });

    expect(html).not.toContain('<section');
    expect(html).not.toContain('bg-');
    expect(html).toContain('flex-wrap');
  });
});

describe('the story section', () => {
  it('heads its three rows and shows the frontmatter text', async () => {
    const project = whywaste('th');
    const html = await render(ProjectStory, 'th', { project });

    expect(html).toContain(projectBlocks.problem.th);
    expect(html).toContain(projectBlocks.approach.th);
    expect(html).toContain(projectBlocks.community.th);
    expect(html).toContain(project.problem);
    expect(html).toContain(project.approach);
  });

  it('heads them in English under /en/', async () => {
    const html = await render(ProjectStory, 'en', { project: whywaste('en') });

    expect(html).toContain(projectBlocks.problem.en);
    expect(html).not.toContain(projectBlocks.problem.th);
  });

  /**
   * The body is the long version of the same thing, so the page shows one or
   * the other and never both.
   */
  it('shows the markdown body instead of the approach sentence', async () => {
    const project = whywaste('th');
    const html = await render(ProjectStory, 'th', { project, Body: ProjectBody });

    expect(html).toContain('เรื่องยาวของโครงการ');
    expect(html).not.toContain(project.approach);
    // The problem block is untouched: a body replaces the approach text only.
    expect(html).toContain(project.problem);
  });

  it('puts the heading beside the text from lg up', async () => {
    const html = await render(ProjectStory, 'th', { project: whywaste('th') });

    expect(html).toContain('lg:grid-cols-3');
  });

  it('takes the one tone the page gives it', async () => {
    const project = whywaste('th');

    const paper = await render(ProjectStory, 'th', { project, tone: 'paper' });
    expect(paper).toContain('bg-paper');
    expect(paper).not.toContain('bg-mist');

    const mist = await render(ProjectStory, 'th', { project, tone: 'mist' });
    expect(mist).toContain('bg-mist');
  });

  /** One band, three rows: the rows are joined by a line, not by a tone. */
  it('is a single band with a line between the rows', async () => {
    const html = await render(ProjectStory, 'th', { project: whywaste('th') });

    expect(html.split('<section').length - 1).toBe(1);
    expect(html.split('border-t border-line').length - 1).toBe(2);
  });

  it('ends with the project’s own sources, and nothing when it has none', async () => {
    const project = whywaste('th');
    const sources = [{ href: 'https://example.com/news', label: 'ข่าว มช.' }];

    const html = await render(ProjectStory, 'th', { project, sources });
    expect(html).toContain('https://example.com/news');
    expect(html).toContain(th['source.label']);
    // Under the last row, not before it.
    expect(html.indexOf(projectBlocks.community.th)).toBeLessThan(
      html.indexOf('https://example.com/news'),
    );

    const bare = await render(ProjectStory, 'th', { project });
    expect(bare).not.toContain(th['source.label']);
  });

  /**
   * The sources line starts where the rows' text starts from lg up, not out
   * under the headings: it is a side-heading row with no heading in it.
   */
  it('aligns the sources with the content column', async () => {
    const sources = [{ href: 'https://example.com/news', label: 'ข่าว มช.' }];
    const html = await render(ProjectStory, 'th', { project: whywaste('th'), sources });

    const at = html.indexOf('https://example.com/news');
    const column = html.lastIndexOf('lg:col-span-2', at);
    const row = html.lastIndexOf('lg:grid-cols-3', at);

    expect(column).toBeGreaterThan(-1);
    expect(column).toBeGreaterThan(row);
  });

  /**
   * The gap under a stacked heading is `SideHeading`'s, the same figure the
   * about page and the achievements page get: this page had none at all
   * before, because the rows never added a margin of their own the way the
   * about page's bands did. The sources row has no heading, so it gets no
   * gap either — it is one block, placed by its own class.
   */
  it('takes the gap under each heading from the layout, and adds none', async () => {
    const sources = [{ href: 'https://example.com/news', label: 'ข่าว มช.' }];
    const rows = sideHeadingRows(
      await render(ProjectStory, 'th', { project: whywaste('th'), sources }),
    );

    expect(rows).toHaveLength(4);

    for (const row of rows.slice(0, 3)) {
      expect(row.heading).not.toBe('');
      expect(row.content).toContain(STACKED_GAP);
      expect(row.firstTag).not.toMatch(TOP_MARGIN);
    }

    expect(rows[3]?.heading).toBe('');
    expect(rows[3]?.content).toBe('lg:col-span-2');
  });

  it('names the community and reads its place smallest part first', async () => {
    const project = whywaste('th');
    const html = await render(ProjectStory, 'th', { project });

    expect(html).toContain(project.community.name);
    expect(html).toContain(`${project.community.district} ${project.community.province}`);
  });

  /** CONTENT_GAPS item 8: the sub-district is not confirmed, so it is absent. */
  it('leaves out a part the file does not have, with no stray separator', async () => {
    const project = whywaste('th');
    expect(project.community.subDistrict).toBeUndefined();

    const html = await render(ProjectStory, 'th', { project });
    expect(html).not.toContain('undefined');
    expect(html).not.toContain(`${project.community.district}  `);
  });

  it('shows a sub-district once the team confirms one', async () => {
    const project = whywaste('th');
    const html = await render(ProjectStory, 'th', {
      project: {
        ...project,
        community: { ...project.community, subDistrict: 'ต.บ้านซาง' },
      },
    });

    expect(html).toContain('ต.บ้านซาง');
  });
});

describe('the optional blocks', () => {
  const source = {
    id: 'S5',
    title: 'ข่าวคณะบริหารธุรกิจ',
    url: 'https://www.ba.cmu.ac.th/',
    publisher: 'คณะบริหารธุรกิจ',
  };

  it('shows no results block at all until there are figures', async () => {
    for (const results of [undefined, []]) {
      const html = await render(ProjectResults, 'th', { results });

      expect(html.trim(), String(results)).toBe('');
      expect(html, String(results)).not.toContain(projectBlocks.results.th);
    }
  });

  it('shows each figure with its own source once there are', async () => {
    const results = [
      { value: '1,200', label: 'กิโลกรัมใบไม้', source },
      { value: '800', label: 'จาน', source },
    ];
    const html = await render(ProjectResults, 'th', { results });

    expect(html).toContain(projectBlocks.results.th);
    expect(html).toContain('1,200');
    expect(html).toContain('กิโลกรัมใบไม้');
    expect(html.split(`href="${source.url}"`).length - 1).toBe(2);
  });

  /** A block that is a band of its own gets the same gap as a story row. */
  it('gives a band the same gap under its heading as a row', async () => {
    const results = [{ value: '1,200', label: 'กิโลกรัมใบไม้', source }];
    const rows = sideHeadingRows(await render(ProjectResults, 'th', { results }));

    expect(rows).toHaveLength(1);
    expect(rows[0]?.content).toContain(STACKED_GAP);
    expect(rows[0]?.firstTag).not.toMatch(TOP_MARGIN);
  });

  it('shows no gallery at all until there are photos', async () => {
    for (const images of [undefined, []]) {
      const html = await render(ProjectGallery, 'th', { images });

      expect(html.trim(), String(images)).toBe('');
      expect(html, String(images)).not.toContain(projectBlocks.photos.th);
    }
  });

  it('shows the photos two to a row on a phone, lazily', async () => {
    const images = [
      { src: leaf, alt: 'ใบไม้แห้ง' },
      { src: leaf, alt: 'จานจากใบไม้' },
    ];
    const html = await render(ProjectGallery, 'th', { images });

    expect(html).toContain(projectBlocks.photos.th);
    expect(html).toContain('grid-cols-2');
    // Three to a row only from lg: at 768 three photos are thumbnails.
    expect(html).toContain('lg:grid-cols-3');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('ใบไม้แห้ง');
    expect(html).toContain('จานจากใบไม้');
  });

  it('shows no empty headings on the project as it stands today', async () => {
    const project = whywaste('th');

    expect(project.results).toBeUndefined();
    expect(project.images).toBeUndefined();

    const results = await render(ProjectResults, 'th', { results: project.results });
    const gallery = await render(ProjectGallery, 'th', { images: project.images });

    expect(`${results}${gallery}`.trim()).toBe('');
  });
});

describe('the recognition block', () => {
  it('shows every award the project links to, with its sources', async () => {
    const project = whywaste('th');
    const html = await render(ProjectRecognition, 'th', { awards: project.awards });

    expect(project.awards).toHaveLength(3);
    for (const award of project.awards) {
      expect(html).toContain(award.result);
      expect(html).toContain(award.event);
      expect(html).toContain(award.year);
      for (const award_source of award.sources) {
        expect(html).toContain(`href="${award_source.url}"`);
      }
    }
  });

  /**
   * The full result, not the badge's short label: this is the page where the
   * whole claim belongs, and one of the three is a stage reached rather than
   * a prize won.
   */
  it('states each award in full, not as a badge label', async () => {
    const [first] = whywaste('th').awards;
    const html = await render(ProjectRecognition, 'th', {
      awards: [first],
    });

    expect(html).toContain(first.result);
  });

  it('renders nothing when the project has no awards', async () => {
    expect((await render(ProjectRecognition, 'th', { awards: [] })).trim()).toBe('');
  });

  it('is in the language of the path', async () => {
    const html = await render(ProjectRecognition, 'en', {
      awards: whywaste('en').awards,
    });

    expect(html).toContain(projectBlocks.recognition.en);
    expect(html).not.toContain(projectBlocks.recognition.th);
  });
});
