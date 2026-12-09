import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { ComponentProps } from 'astro/types';
import { describe, expect, it } from 'vitest';

import SourceLink from '../../src/components/ui/SourceLink.astro';
import SourceList from '../../src/components/ui/SourceList.astro';
import Stat from '../../src/components/ui/Stat.astro';

const container = await AstroContainer.create();

const CMU_NEWS = 'https://www.cmu.ac.th/th/article/9b37ccea-8da0-429c-a6b8-4ee8c9eb92ff';

describe('SourceLink', () => {
  it('says "ที่มา:" and links to the source', async () => {
    const html = await container.renderToString(SourceLink, {
      props: { href: CMU_NEWS, label: 'ข่าว มช. 26 ก.ย. 2568' },
    });

    expect(html).toContain('ที่มา:');
    expect(html).toContain(`href="${CMU_NEWS}"`);
    expect(html).toContain('ข่าว มช. 26 ก.ย. 2568');
  });

  it('always opens in a new tab, because a source is always elsewhere', async () => {
    const html = await container.renderToString(SourceLink, {
      props: { href: CMU_NEWS, label: 'ข่าว มช.' },
    });

    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener"');
    expect(html).toContain('(เปิดหน้าต่างใหม่)');
  });

  it('uses .text-quiet rather than naming a colour that fails on some tones', async () => {
    const html = await container.renderToString(SourceLink, {
      props: { href: CMU_NEWS, label: 'ข่าว มช.' },
    });

    expect(html).toContain('text-quiet');
    expect(html).not.toContain('text-ink-muted');
  });
});

/**
 * One claim with three sources is one citation line, not three. Stacking a
 * labelled line per source repeated "ที่มา:" down the block and read as three
 * separate claims.
 */
describe('SourceList', () => {
  const CMU_SEP = 'https://www.cmu.ac.th/th/article/sep';
  const two = [
    { href: CMU_NEWS, label: 'ข่าว มช. 26 ก.ย. 2568' },
    { href: CMU_SEP, label: 'ข่าว มช. 10 ก.ย. 2568' },
  ];

  it('says "ที่มา:" once, however many sources there are', async () => {
    const html = await container.renderToString(SourceList, { props: { sources: two } });

    expect(html.match(/ที่มา:/g)).toHaveLength(1);
    for (const source of two) {
      expect(html).toContain(`href="${source.href}"`);
      expect(html).toContain(source.label);
    }
  });

  it('puts them on one line, separated by a comma', async () => {
    const html = await container.renderToString(SourceList, { props: { sources: two } });

    expect(html.match(/<p[\s>]/g)).toHaveLength(1);
    expect(html).toContain(', ');
  });

  it('renders nothing at all when there are no sources', async () => {
    const html = await container.renderToString(SourceList, { props: { sources: [] } });

    expect(html.trim()).toBe('');
  });

  it('opens every source in a new tab', async () => {
    const html = await container.renderToString(SourceList, { props: { sources: two } });

    expect(html.match(/target="_blank"/g)).toHaveLength(2);
  });
});

describe('Stat', () => {
  const props = {
    value: '10,000 บาท',
    label: 'ทุนรางวัลจากงาน Enactus Thailand National Exposition 2025',
    source: {
      href: 'https://www.cmubs.cmu.ac.th/blog/2025/07/14/14072025/',
      label: 'ข่าว CMUBS',
    },
  };

  it('renders the value, the label and the source together', async () => {
    const html = await container.renderToString(Stat, { props });

    expect(html).toContain('10,000 บาท');
    expect(html).toContain(props.label);
    expect(html).toContain('ที่มา:');
    expect(html).toContain(props.source.href);
  });

  it('will not type-check without a source, and will not render either', async () => {
    // @ts-expect-error a number on this site cannot exist without a source
    const bad: ComponentProps<typeof Stat> = { value: '75,000', label: 'โครงการทั่วโลก' };

    await expect(container.renderToString(Stat, { props: bad })).rejects.toThrow();
  });

  it('will not type-check with a source that has no link', () => {
    const bad: ComponentProps<typeof Stat> = {
      value: '33',
      label: 'ประเทศ',
      // @ts-expect-error the source needs an href, not just a name
      source: { label: 'Enactus' },
    };

    expect(bad.source).toBeDefined();
  });
});
