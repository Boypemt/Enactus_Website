import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Heading from '../../src/components/ui/Heading.astro';
import {
  headingSizes,
  type HeadingLevel,
} from '../../src/components/ui/Heading.variants';
import SectionHeader from '../../src/components/ui/SectionHeader.astro';

const container = await AstroContainer.create();

const heading = async (
  props: Record<string, unknown>,
  slot = 'ผลงานและรางวัล',
): Promise<string> =>
  container.renderToString(Heading, { props, slots: { default: slot } });

const header = async (props: Record<string, unknown>): Promise<string> =>
  container.renderToString(SectionHeader, { props });

describe('Heading', () => {
  it('renders the tag for its level', async () => {
    for (const level of [1, 2, 3, 4] as HeadingLevel[]) {
      expect(await heading({ level }), `level ${level}`).toContain(`<h${level}`);
    }
  });

  it('adds no size class without `size`, leaving the base layer to size it', async () => {
    const html = await heading({ level: 2 });

    expect(html).not.toMatch(/text-h[123]/);
  });

  it('separates the visual size from the level', async () => {
    const html = await heading({ level: 3, size: 'h2' });

    expect(html).toContain('<h3');
    expect(html).toContain('text-h2');
  });

  it('renders every size', async () => {
    for (const size of headingSizes.keys) {
      expect(await heading({ level: 2, size }), size).toContain(headingSizes(size));
    }
  });

  it('passes an id through, so a Section can point at it', async () => {
    expect(await heading({ level: 2, id: 'awards' })).toContain('id="awards"');
  });
});

describe('SectionHeader', () => {
  it('renders an h2 with the title by default', async () => {
    const html = await header({ title: 'ผลงานและรางวัล' });

    expect(html).toContain('<h2');
    expect(html).toContain('ผลงานและรางวัล');
  });

  it('takes level 3 for a header inside a section', async () => {
    expect(await header({ title: 'กรอบโฟกัส', level: 3 })).toContain('<h3');
  });

  it('renders the lead only when there is one', async () => {
    expect(await header({ title: 'ผลงาน', lead: 'รางวัลและเวทีที่ทีมได้รับเลือก' })).toContain(
      'รางวัลและเวทีที่ทีมได้รับเลือก',
    );
    expect(await header({ title: 'ผลงาน' })).not.toContain('text-lead');
  });

  /**
   * `balance` evens the line lengths of short text; `pretty`, which the base
   * layer gives every paragraph, is for paragraph-length text. Asking for one
   * is a decision about the copy, so it is a prop, not the default.
   */
  it('balances the lead only when asked to', async () => {
    const lead = 'ทีมนักศึกษาหลายคณะที่ทำโครงการร่วมกับชุมชน';

    expect(await header({ title: 'ผลงาน', lead })).not.toContain('text-balance');
    expect(await header({ title: 'ผลงาน', lead, balanceLead: true })).toContain(
      'text-balance',
    );
  });

  it('does not mute the lead, which would fail on a forest tone', async () => {
    const html = await header({ title: 'ผลงาน', lead: 'รางวัล' });

    expect(html).not.toContain('text-ink-muted');
  });

  /**
   * At mt-1 the kicker sat against the h1 and the two read as one wrapped
   * line rather than a label above a headline.
   */
  it('keeps a clear gap between the kicker and the heading', async () => {
    const html = await header({ title: 'ผลงาน', kicker: '2568' });

    expect(html).toMatch(/<p class="[^"]*mb-3[^"]*">2568<\/p>/);
    expect(html).not.toContain('mt-1');
  });

  it('renders the kicker only when given one', async () => {
    expect(await header({ title: 'ผลงาน', kicker: '2568' })).toContain('2568');
    expect(await header({ title: 'ผลงาน' })).not.toContain('text-small');
  });

  it('centres only when asked', async () => {
    expect(await header({ title: 'ผลงาน', align: 'center' })).toContain('text-center');
    expect(await header({ title: 'ผลงาน' })).not.toContain('text-center');
  });

  it('puts the id on the heading, not the wrapper', async () => {
    const html = await header({ title: 'ผลงาน', id: 'awards' });

    expect(html).toMatch(/<h2[^>]*id="awards"/);
  });
});
