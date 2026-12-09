import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Steps from '../../src/components/ui/Steps.astro';
import Timeline from '../../src/components/ui/Timeline.astro';
import TimelineItem from '../../src/components/ui/TimelineItem.astro';

const container = await AstroContainer.create();

describe('Timeline', () => {
  it('is an ordered list, because the order is the meaning', async () => {
    const html = await container.renderToString(Timeline, {
      slots: { default: '<li>a</li>' },
    });

    expect(html).toContain('<ol');
    expect(html).toContain('list-none');
  });
});

describe('TimelineItem', () => {
  const props = {
    date: 'ก.ย. 2568',
    title: 'ตัวแทนประเทศไทย ในรอบ Early Stage Pitches',
    body: 'งาน Enactus World Cup 2025 ที่ศูนย์การประชุมแห่งชาติสิริกิติ์',
    sources: [
      {
        href: 'https://www.cmu.ac.th/th/article/9b37ccea-8da0-429c-a6b8-4ee8c9eb92ff',
        label: 'ข่าว มช. 26 ก.ย. 2568',
      },
    ],
  };

  it('renders the date, the title, the body and the source', async () => {
    const html = await container.renderToString(TimelineItem, { props });

    expect(html).toContain('ก.ย. 2568');
    expect(html).toContain(props.title);
    expect(html).toContain(props.body);
    expect(html).toContain('ที่มา:');
  });

  /** One event reported by two pages is still one event, and one line. */
  it('puts every source on a single labelled line', async () => {
    const second = { href: 'https://www.cmubs.cmu.ac.th/blog/x/', label: 'ข่าว CMUBS' };
    const html = await container.renderToString(TimelineItem, {
      props: { ...props, sources: [...props.sources, second] },
    });

    expect(html.split('ที่มา:').length - 1).toBe(1);
    expect(html).toContain(props.sources[0]?.href);
    expect(html).toContain(second.href);
  });

  it('renders nothing for a body or a source it was not given', async () => {
    const html = await container.renderToString(TimelineItem, {
      props: { date: 'มี.ค. 2568', title: 'เริ่มต้น' },
    });

    expect(html).not.toContain('ที่มา:');
    expect(html).not.toContain('<p class="mt-2');
  });

  it('puts the title at level 3, under the section heading', async () => {
    expect(await container.renderToString(TimelineItem, { props })).toContain('<h3');
  });

  /**
   * The dots are what the eye follows down the sequence, so they are the
   * brand's green. Leaf is 1.9:1 on forest, so a dark band gets yellow
   * instead; see tests/unit/contrast.test.ts for the measurements.
   */
  it('draws the marker in leaf, and in yellow on a dark band', async () => {
    const html = await container.renderToString(TimelineItem, { props });

    expect(html).toContain('bg-leaf');
    // `&` is escaped in an attribute; the browser parses the class back.
    expect(html).toContain('.on-dark');
    expect(html).toContain(']:bg-yellow');
    expect(html).not.toContain('bg-current');
  });

  it('hides the marker from screen readers', async () => {
    expect(await container.renderToString(TimelineItem, { props })).toMatch(
      /<span[^>]*aria-hidden="true"/,
    );
  });
});

describe('Steps', () => {
  const items = [
    { title: 'ฟังจากชุมชน', body: 'ลงพื้นที่ คุยกับคนในชุมชน' },
    { title: 'ออกแบบร่วมกัน', body: 'คิดสินค้าหรือบริการกับชุมชน' },
  ];

  it('renders an ordered list of the steps it is given', async () => {
    const html = await container.renderToString(Steps, { props: { items } });

    expect(html).toContain('<ol');
    expect(html).toContain('ฟังจากชุมชน');
    expect(html).toContain('ออกแบบร่วมกัน');
  });

  it('numbers them visually but hides the number, which the <ol> already says', async () => {
    const html = await container.renderToString(Steps, { props: { items } });

    expect(html).toMatch(/aria-hidden="true"[^>]*>\s*1/);
    expect(html).toMatch(/aria-hidden="true"[^>]*>\s*2/);
  });

  it('draws the number circle in the current colour', async () => {
    expect(await container.renderToString(Steps, { props: { items } })).toContain(
      'border-current',
    );
  });

  it('renders nothing at all for an empty list', async () => {
    const html = await container.renderToString(Steps, { props: { items: [] } });

    expect(html.trim()).toBe('');
  });
});
