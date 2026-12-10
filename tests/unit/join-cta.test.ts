/**
 * The three states of "how to apply", and the one thing they have in common:
 * whatever the team has given us, the reader is left with something to do.
 *
 * docs/prompts/11-join-contact.md asks for exactly this — the fallback chain
 * tested by toggling the data — so each state is built from a literal here
 * rather than from `site`. The live data gets one test of its own, and it is
 * about the defaults being wired to it rather than about what it holds.
 */
import { describe, expect, it } from 'vitest';

import { site, type Recruitment, type SocialLinks } from '../../src/data/site';
import { joinCta } from '../../src/lib/join';

const NO_CHANNEL: SocialLinks = { facebook: '', instagram: '', line: '', email: '' };

const CHANNELS: SocialLinks = {
  facebook: 'https://www.facebook.com/example-team',
  instagram: '',
  line: '',
  email: 'team@example.org',
};

const NO_FORM: Recruitment = { formUrl: '', note: null };

const FORM: Recruitment = { formUrl: 'https://forms.example.org/join', note: null };

describe('joinCta', () => {
  it('links the recruitment form when there is one', () => {
    expect(joinCta(FORM, NO_CHANNEL)).toEqual({
      kind: 'form',
      href: 'https://forms.example.org/join',
    });
  });

  it('prefers the form over the channels, as docs/CONTENT.md orders them', () => {
    expect(joinCta(FORM, CHANNELS).kind).toBe('form');
  });

  it('falls back to the note and the channels, in that order', () => {
    const cta = joinCta(NO_FORM, CHANNELS);

    expect(cta.kind).toBe('channels');
    if (cta.kind !== 'channels') throw new Error('expected the channels state');
    expect(cta.channels.map((channel) => channel.key)).toEqual(['facebook', 'email']);
    expect(cta.note).toBeNull();
  });

  it("carries the team's own note where they have given us one", () => {
    const note = { th: 'รับสมัครรอบหน้าเดือนหน้า', en: 'Next round opens next month' };
    const cta = joinCta({ formUrl: '', note }, CHANNELS);

    if (cta.kind !== 'channels') throw new Error('expected the channels state');
    expect(cta.note).toEqual(note);
  });

  it('falls back to the contact page when there is neither', () => {
    expect(joinCta(NO_FORM, NO_CHANNEL)).toEqual({ kind: 'contact' });
  });

  it('never returns the channels state with nothing in it', () => {
    for (const recruitment of [NO_FORM, FORM]) {
      for (const social of [NO_CHANNEL, CHANNELS]) {
        const cta = joinCta(recruitment, social);
        if (cta.kind === 'channels') expect(cta.channels.length).toBeGreaterThan(0);
      }
    }
  });

  it('treats a form URL of only spaces as no form at all', () => {
    expect(joinCta({ formUrl: '   ', note: null }, NO_CHANNEL)).toEqual({
      kind: 'contact',
    });
  });

  it('reads the site data by default, whichever state that puts it in', () => {
    expect(joinCta()).toEqual(joinCta(site.recruitment, site.social));
  });
});
