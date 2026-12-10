import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Footer from '../../src/components/layout/Footer.astro';
import Header from '../../src/components/layout/Header.astro';
import LanguageSwitcher from '../../src/components/layout/LanguageSwitcher.astro';
import MobileNav from '../../src/components/layout/MobileNav.astro';
import SkipLink from '../../src/components/layout/SkipLink.astro';
import { buttonSizes, buttonVariants } from '../../src/components/ui/Button.variants';
import { sectionTones } from '../../src/components/ui/Section.variants';
import { HEADER_NAV_ROUTES, SITE_ROUTES } from '../../src/data/routes';
import { site, socialChannels } from '../../src/data/site';
import { formatYear } from '../../src/i18n/utils';
import { telHref } from '../../src/lib/links';
import th from '../../src/i18n/th.json';
import en from '../../src/i18n/en.json';

const renderAt = async (
  Component: Parameters<AstroContainer['renderToString']>[0],
  url: string,
  props: Record<string, unknown> = {},
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Component, { props, request: new Request(url) });
};

describe('SkipLink', () => {
  it('points at the main landmark BaseLayout renders', async () => {
    const html = await renderAt(SkipLink, 'https://example.com/about');
    expect(html).toContain('href="#main"');
  });

  it('says it in the page language', async () => {
    expect(await renderAt(SkipLink, 'https://example.com/about')).toContain(
      th['a11y.skip'],
    );
    expect(await renderAt(SkipLink, 'https://example.com/en/about')).toContain(
      en['a11y.skip'],
    );
  });

  it('is hidden until focused, and then visible', async () => {
    const html = await renderAt(SkipLink, 'https://example.com/');
    expect(html).toContain('sr-only');
    expect(html).toContain('focus:not-sr-only');
  });

  it('carries on-dark, so its focus ring is yellow rather than leaf on forest', async () => {
    const html = await renderAt(SkipLink, 'https://example.com/');
    expect(html).toContain('on-dark');
    expect(html).toContain('focus:bg-forest');
  });
});

describe('LanguageSwitcher', () => {
  it('links the other language to the same page, in both directions', async () => {
    const onThai = await renderAt(LanguageSwitcher, 'https://example.com/achievements');
    expect(onThai).toContain('href="/en/achievements"');

    const onEnglish = await renderAt(
      LanguageSwitcher,
      'https://example.com/en/achievements',
    );
    expect(onEnglish).toContain('href="/achievements"');
  });

  it('keeps the home page of each language at its own path', async () => {
    expect(await renderAt(LanguageSwitcher, 'https://example.com/')).toContain(
      'href="/en"',
    );
    expect(await renderAt(LanguageSwitcher, 'https://example.com/en')).toContain(
      'href="/"',
    );
  });

  it('does not link the language you are already reading', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/join');

    // One link only: the other language.
    expect(html.match(/<a\b/g)).toHaveLength(1);
    expect(html).toContain('aria-current="true"');
    expect(html).not.toContain('href="/join"');
  });

  it('says which language a link leads to, with hreflang', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/join');
    expect(html).toContain('hreflang="en"');
  });

  it('names each language in full for a screen reader, after the visible label', async () => {
    const thai = await renderAt(LanguageSwitcher, 'https://example.com/join');
    expect(thai).toContain('TH');
    expect(thai).toContain('EN');
    // WCAG 2.5.3: the accessible name contains the visible text rather than
    // replacing it, so the full name is appended and not an aria-label.
    expect(thai).not.toContain('aria-label="ภาษา');
    expect(thai).toContain(th['lang.en.full']);
    expect(thai).toContain(th['lang.th.full']);

    const english = await renderAt(LanguageSwitcher, 'https://example.com/en/join');
    expect(english).toContain(en['lang.th.full']);
  });

  it('is a group rather than a nav, so it can appear twice on a page', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/');
    expect(html).toContain('role="group"');
    expect(html).toContain(`aria-label="${th['nav.language']}"`);
    expect(html).not.toContain('<nav');
  });

  it('gives each item a tap target over the 48px minimum', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/');
    // The root font-size is 18px, so min-h-12 is 54px.
    expect(html).toContain('min-h-12');
    expect(html).toContain('min-w-12');
  });

  it('takes a class from the caller', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/', {
      class: 'ml-2',
    });
    expect(html).toContain('ml-2');
  });
});

describe('Header', () => {
  it('shows the wordmark as text, linking to the home page of this language', async () => {
    const thai = await renderAt(Header, 'https://example.com/about');
    const wordmark = /<a href="\/"[^>]*>([\s\S]*?)<\/a>/.exec(thai);

    expect(wordmark?.[1]).toContain('Enactus CMU');
    // Golden rule 7: no image, no drawn mark, until the official files exist.
    expect(wordmark?.[1]).not.toContain('<img');
    expect(wordmark?.[1]).not.toContain('<svg');

    const english = await renderAt(Header, 'https://example.com/en/about');
    expect(english).toContain('href="/en"');
  });

  it('links every page but the call to action, in the page language', async () => {
    const html = await renderAt(Header, 'https://example.com/');
    for (const route of HEADER_NAV_ROUTES) {
      expect(html, route.path).toContain(
        `href="${route.path === '/' ? '/' : route.path}"`,
      );
      expect(html, route.path).toContain(th[route.navKey as keyof typeof th]);
    }

    const english = await renderAt(Header, 'https://example.com/en/');
    expect(english).toContain('href="/en/about"');
    expect(english).toContain(en['nav.about']);
  });

  it('marks the page you are on, and only that one', async () => {
    const html = await renderAt(Header, 'https://example.com/projects');

    // The nav bar, the mobile sheet and the <noscript> nav each list the
    // pages, so what matters is that nothing but the current page is marked.
    const marked = [...html.matchAll(/href="([^"]*)"[^>]*aria-current="page"/g)].map(
      (match) => match[1],
    );
    expect(marked.length).toBeGreaterThan(0);
    expect(new Set(marked)).toEqual(new Set(['/projects']));
  });

  it('marks the contact page when that is where you are', async () => {
    const html = await renderAt(Header, 'https://example.com/en/contact');
    expect(html).toMatch(/aria-current="page"/);
    expect(html).toContain('href="/en/contact"');
  });

  it('marks nothing on a page that is not in the nav', async () => {
    const html = await renderAt(Header, 'https://example.com/styleguide');
    expect(html).not.toContain('aria-current="page"');
  });

  it('renders contact as the primary button, at size md', async () => {
    const html = await renderAt(Header, 'https://example.com/');
    expect(html).toContain(buttonVariants('primary'));
    expect(html).toContain(buttonSizes('md'));
  });

  it('names the nav landmark, once', async () => {
    const html = await renderAt(Header, 'https://example.com/');
    expect(html).toContain(`aria-label="${th['nav.main']}"`);
    expect(html.match(/aria-label="เมนูหลัก"/g)).toHaveLength(1);
  });

  it('is sticky and lifts with shadow-lift rather than a shadow of its own', async () => {
    const html = await renderAt(Header, 'https://example.com/');
    expect(html).toContain('sticky');
    expect(html).toContain('top-0');
    expect(html).toContain('shadow-lift');
  });

  it('watches a sentinel with IntersectionObserver, not a scroll listener', async () => {
    const html = await renderAt(Header, 'https://example.com/');
    expect(html).toContain('data-header-sentinel');
    expect(html).toContain('IntersectionObserver');
    expect(html).not.toContain("addEventListener('scroll'");
    expect(html).not.toContain('onscroll');
  });

  it('keeps the nav reachable with no JavaScript', async () => {
    const html = await renderAt(Header, 'https://example.com/');
    const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)?.[1] ?? '';

    expect(noscript).not.toBe('');
    for (const route of SITE_ROUTES) {
      expect(noscript, route.path).toContain(`href="${route.path}"`);
    }
  });
});

describe('MobileNav', () => {
  it('ships its button hidden, and lets the script reveal it', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    // A button that cannot work without JavaScript should not be there
    // without JavaScript. The Header's <noscript> nav covers that case.
    expect(html).toMatch(/<button[^>]*\bhidden\b/);
    expect(html).toContain('toggle.hidden = false');
  });

  it('wires the button to the sheet it controls', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    expect(html).toContain('aria-controls="mobile-menu"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('id="mobile-menu"');
  });

  it('is a modal dialog named by its own title', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('aria-labelledby="mobile-menu-title"');
    expect(html).toContain('id="mobile-menu-title"');
    // The title is not a heading: the sheet is on every page, and it would
    // sit in the outline before the page's own h1.
    expect(html).not.toMatch(/<h[1-6][^>]*id="mobile-menu-title"/);
  });

  it('starts closed with the hidden attribute, so it is out of the tab order', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    const sheet = /<div id="mobile-menu"[\s\S]*?>/.exec(html)?.[0] ?? '';
    expect(sheet).toContain('hidden');
  });

  it('lists every page, with rows over the 56px the design system asks for', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    for (const route of SITE_ROUTES) {
      expect(html, route.path).toContain(`href="${route.path}"`);
    }
    // The root font-size is 18px, so min-h-14 is 63px.
    expect(html).toContain('min-h-14');
  });

  it('localises every row', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/en/join');
    expect(html).toContain('href="/en/about"');
    expect(html).toContain(en['nav.about']);
    expect(html).toMatch(/href="\/en\/join"[^>]*aria-current="page"/);
  });

  it('puts the language switch and the contact button at the bottom', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    const bottom = html.lastIndexOf('mt-auto');

    expect(bottom).toBeGreaterThan(-1);
    expect(html.indexOf('role="group"')).toBeGreaterThan(bottom);
    expect(html.indexOf(buttonVariants('primary'))).toBeGreaterThan(bottom);
  });

  it('has a close button labelled in the page language', async () => {
    expect(await renderAt(MobileNav, 'https://example.com/')).toContain(th['nav.close']);
    expect(await renderAt(MobileNav, 'https://example.com/en/')).toContain(
      en['nav.close'],
    );
  });

  it('closes on Escape and on the close button, and returns focus', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    expect(html).toContain("event.key === 'Escape'");
    expect(html).toContain("closeButton.addEventListener('click', closeSheet)");
    expect(html).toContain('lastFocused');
    expect(html).toContain('back.focus()');
  });

  it('traps Tab inside the sheet in both directions', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    expect(html).toContain("event.key !== 'Tab'");
    expect(html).toContain('event.shiftKey');
    expect(html).toContain('last.focus()');
    expect(html).toContain('first.focus()');
  });

  it('stops the page behind it scrolling, and unlocks it again', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    expect(html).toContain("document.body.classList.add('overflow-hidden')");
    expect(html).toContain("document.body.classList.remove('overflow-hidden')");
  });

  it('closes itself if the window grows past the breakpoint while open', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    // Otherwise the CSS hides the sheet and leaves the body locked with
    // nothing on screen to unlock it.
    // lg (64rem): the same breakpoint the CSS hides the sheet at.
    expect(html).toContain("matchMedia('(min-width: 64rem)')");
  });

  it('is there until the desktop nav fits, which is lg', async () => {
    const html = await renderAt(MobileNav, 'https://example.com/');
    expect(html).toContain('lg:hidden');
    expect(html).not.toContain('md:hidden');
  });
});

describe('Footer', () => {
  it('sits on the forest band, as the design system specifies', async () => {
    const html = await renderAt(Footer, 'https://example.com/');
    expect(html).toContain(sectionTones('forest'));
    // on-dark comes with that tone and is what makes the text paper and the
    // focus ring yellow.
    expect(html).toContain('on-dark');
  });

  it('shows the wordmark as text and the tagline, in the page language', async () => {
    const thai = await renderAt(Footer, 'https://example.com/');
    expect(thai).toContain('Enactus CMU');
    expect(thai).toContain(th['site.tagline']);

    const english = await renderAt(Footer, 'https://example.com/en/');
    expect(english).toContain(en['site.tagline']);
  });

  it('lists every page, which is what keeps the nav reachable with no JS', async () => {
    const html = await renderAt(Footer, 'https://example.com/');
    for (const route of SITE_ROUTES) {
      expect(html, route.path).toContain(`href="${route.path}"`);
    }
    expect(html).toContain(`aria-label="${th['nav.footer']}"`);
  });

  it('localises every link', async () => {
    const html = await renderAt(Footer, 'https://example.com/en/about');
    expect(html).toContain('href="/en/projects"');
    expect(html).toContain('href="/en"');
    expect(html).not.toContain('href="/projects"');
  });

  it('shows a channel block only once the team has given us a channel', async () => {
    const html = await renderAt(Footer, 'https://example.com/');
    const channels = socialChannels();

    if (channels.length === 0) {
      // Golden rule 1: no filler, no "coming soon" — the block is simply
      // absent, and nothing names a channel that does not exist.
      expect(html).not.toContain(th['channels.title']);
      expect(html.toLowerCase()).not.toContain('facebook');
    } else {
      expect(html).toContain(th['channels.title']);
      for (const channel of channels) {
        expect(html, channel.key).toContain(`href="${channel.href}"`);
        expect(html, channel.key).toContain(channel.label);
      }
    }
  });

  it('leaves the partners’ own email and phone to the contact page', async () => {
    const html = await renderAt(Footer, 'https://example.com/');

    // Rakkaew's number is the national programme's. In the footer of every
    // page it would send people looking for the CMU team to the Foundation.
    for (const partner of site.partners) {
      if (partner.email !== '') {
        expect(html, partner.name.en).not.toContain(partner.email);
      }
      if (partner.phone !== '') {
        expect(html, partner.name.en).not.toContain(partner.phone);
        expect(html, partner.name.en).not.toContain(telHref(partner.phone));
      }
    }
  });

  it('shows every partner as a name linking to its own page', async () => {
    const html = await renderAt(Footer, 'https://example.com/');

    expect(html).toContain(th['partners.title']);
    for (const partner of site.partners) {
      expect(html, partner.name.en).toContain(partner.name.th);
      expect(html, partner.name.en).toContain(`href="${partner.url}"`);
    }
  });

  it('opens a partner link in a new tab, and says so', async () => {
    const html = await renderAt(Footer, 'https://example.com/');
    // Leaving the site should never be a surprise (DESIGN_SYSTEM.md).
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener"');
    expect(html).toContain(th['a11y.newTab']);
  });

  it('shows a partner with no URL as text rather than a dead link', async () => {
    const html = await renderAt(Footer, 'https://example.com/');
    // Nothing in the data has an empty url today; this pins the behaviour
    // for the next partner, who may arrive without a page.
    const linked = [...html.matchAll(/<a[^>]*href="([^"]*)"/g)].map((m) => m[1]);
    expect(linked).not.toContain('');
  });

  it('carries no partner logo, only their names', async () => {
    const html = await renderAt(Footer, 'https://example.com/');
    expect(html).not.toContain('<img');
  });

  it('shows the support line and the trademark disclaimer', async () => {
    const thai = await renderAt(Footer, 'https://example.com/');
    expect(thai).toContain(th['footer.support']);
    expect(thai).toContain(th['footer.disclaimer']);

    const english = await renderAt(Footer, 'https://example.com/en/');
    expect(english).toContain(en['footer.support']);
    expect(english).toContain(en['footer.disclaimer']);
  });

  /**
   * Only from 640px up: at phone width the support line is four tight lines
   * and balancing those puts the ราก|แก้ว break straight back.
   */
  it('balances the support line on anything wider than a phone', async () => {
    const html = await renderAt(Footer, 'https://example.com/');

    expect(html).toContain('sm:text-balance');
    expect(html).not.toContain('"max-w-prose text-balance"');
  });

  it('dates the copyright in the era the reader uses', async () => {
    const thisYear = new Date();

    const thai = await renderAt(Footer, 'https://example.com/');
    expect(thai).toContain(`© ${formatYear(thisYear, 'th')}`);

    const english = await renderAt(Footer, 'https://example.com/en/');
    expect(english).toContain(`© ${formatYear(thisYear, 'en')}`);
  });
});
