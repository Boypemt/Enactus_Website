import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Accordion from '../../src/components/ui/Accordion.astro';

const container = await AstroContainer.create();

const items = [
  {
    q: 'ต้องเรียนคณะบริหารธุรกิจไหม?',
    a: 'ไม่จำเป็น สมาชิกและอาจารย์ที่ปรึกษามาจากหลายคณะ',
  },
  {
    q: 'ร่วมทีมได้ตอนไหน?',
    a: 'ติดตามประกาศรับสมัครได้ทางช่องทางของทีม',
  },
];

const render = async (props: Record<string, unknown>): Promise<string> =>
  container.renderToString(Accordion, { props });

describe('Accordion', () => {
  it('uses native details/summary, so it needs no JavaScript', async () => {
    const html = await render({ items });

    expect(html).toContain('<details');
    expect(html).toContain('<summary');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('role="button"');
  });

  it('renders one row per item, with the question and the answer', async () => {
    const html = await render({ items });

    expect(html.match(/<details/g) ?? []).toHaveLength(2);
    for (const item of items) {
      expect(html).toContain(item.q);
      expect(html).toContain(item.a);
    }
  });

  it('gives the summary a tap target of at least 48px', async () => {
    // min-h-12 is 3rem, and the root font-size is 18px, so 54px.
    expect(await render({ items })).toContain('min-h-12');
  });

  it('starts with every row closed', async () => {
    expect(await render({ items })).not.toMatch(/<details[^>]*\sopen/);
  });

  it('leaves the rows independent rather than closing each other', async () => {
    expect(await render({ items })).not.toMatch(/<details[^>]*name=/);
  });

  it('marks the chevron decorative, since the summary text carries the meaning', async () => {
    const html = await render({ items });

    expect(html).toContain('accordion-chevron');
    expect(html).toContain('aria-hidden="true"');
  });

  it('renders nothing at all for an empty list', async () => {
    expect((await render({ items: [] })).trim()).toBe('');
  });

  it('merges the caller class last and spreads extra attributes', async () => {
    const html = await render({ items, class: 'mt-6', 'data-test': 'faq' });

    expect(html).toMatch(/class="[^"]*mt-6"/);
    expect(html).toContain('data-test="faq"');
  });
});
