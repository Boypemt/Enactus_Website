import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Button from '../../src/components/ui/Button.astro';
import { buttonSizes, buttonVariants } from '../../src/components/ui/Button.variants';

const render = async (
  props: Record<string, unknown> = {},
  label = 'ดูโครงการของเรา',
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Button, { props, slots: { default: label } });
};

describe('Button — element choice', () => {
  it('renders a <button> with type="button" when there is no href', async () => {
    const html = await render();

    expect(html).toContain('<button');
    expect(html).toContain('type="button"');
    expect(html).not.toContain('<a');
  });

  it('renders an <a> when href is set, and no type attribute', async () => {
    const html = await render({ href: '/projects' });

    expect(html).toContain('<a');
    expect(html).toContain('href="/projects"');
    expect(html).not.toContain('<button');
    expect(html).not.toContain('type="button"');
  });

  it('takes a submit type for a form', async () => {
    expect(await render({ type: 'submit' })).toContain('type="submit"');
  });
});

describe('Button — external links', () => {
  it('opens in a new tab, says so to a screen reader, and shows the icon', async () => {
    const html = await render({ href: 'https://enactus.org/', external: true });

    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener"');
    expect(html).toContain('lucide-external-link');
    expect(html).toContain('(เปิดหน้าต่างใหม่)');
    expect(html).toMatch(/class="sr-only"/);
  });

  it('does none of that for an internal link', async () => {
    const html = await render({ href: '/projects' });

    expect(html).not.toContain('target="_blank"');
    expect(html).not.toContain('(เปิดหน้าต่างใหม่)');
    expect(html).not.toContain('lucide-external-link');
  });

  it('lets the external icon win over iconEnd rather than showing both', async () => {
    const html = await render({
      href: 'https://enactus.org/',
      external: true,
      iconEnd: 'arrow-right',
    });

    expect(html).toContain('lucide-external-link');
    expect(html).not.toContain('lucide-arrow-right');
  });
});

describe('Button — disabled', () => {
  it('uses the native attribute on a <button>', async () => {
    const html = await render({ disabled: true });

    // The class list carries aria-disabled:* utilities, so match the attribute.
    expect(html).toMatch(/<button[^>]+ disabled>/);
    expect(html).not.toMatch(/aria-disabled=/);
  });

  it('drops href on a link but keeps it focusable and announced', async () => {
    const html = await render({ href: '/join', disabled: true });

    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain('role="link"');
    expect(html).toContain('tabindex="0"');
    expect(html).not.toContain('href=');
  });

  it('does not promise a new tab it cannot open', async () => {
    const html = await render({
      href: 'https://enactus.org/',
      external: true,
      disabled: true,
    });

    expect(html).not.toContain('target="_blank"');
    expect(html).not.toContain('(เปิดหน้าต่างใหม่)');
  });
});

describe('Button — appearance', () => {
  it('is primary and md by default', async () => {
    const html = await render();

    expect(html).toContain('bg-yellow');
    expect(html).toContain('min-h-12');
  });

  it('renders every variant with its own classes', async () => {
    for (const variant of buttonVariants.keys) {
      const html = await render({ variant });
      for (const name of buttonVariants(variant).split(' ')) {
        expect(html, variant).toContain(name);
      }
    }
  });

  it('renders every size, and each is at least 48px tall', async () => {
    for (const size of buttonSizes.keys) {
      const html = await render({ size });
      expect(html, size).toMatch(/min-h-1[2-9]|min-h-2\d/);
      expect(html, size).toContain(buttonSizes(size).split(' ')[0]);
    }
  });

  it('takes icons at either end', async () => {
    const html = await render({ iconStart: 'leaf', iconEnd: 'arrow-right' });

    expect(html).toContain('lucide-leaf');
    expect(html).toContain('lucide-arrow-right');
  });

  it('goes full width only when asked', async () => {
    expect(await render({ fullWidth: true })).toContain('w-full');
    expect(await render()).not.toContain('w-full');
  });

  it('merges the caller class last', async () => {
    expect(await render({ class: 'mt-4' })).toMatch(/class="[^"]*mt-4"/);
  });

  it('spreads extra attributes onto the root element', async () => {
    expect(await render({ href: '/contact', 'data-test': 'cta' })).toContain(
      'data-test="cta"',
    );
  });

  it('renders its slot', async () => {
    expect(await render({}, 'ร่วมทีมกับเรา')).toContain('ร่วมทีมกับเรา');
  });
});
