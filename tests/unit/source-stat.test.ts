import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { ComponentProps } from 'astro/types';
import { describe, expect, it } from 'vitest';

import SourceLink from '../../src/components/ui/SourceLink.astro';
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
