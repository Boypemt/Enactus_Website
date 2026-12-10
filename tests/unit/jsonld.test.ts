import { describe, expect, it } from 'vitest';

import {
  ancestorPaths,
  breadcrumbSchema,
  organizationSchema,
  serialiseJsonLd,
} from '../../src/lib/jsonld';

const ORG = {
  name: 'Enactus CMU',
  url: 'https://enactus-cmu.example/',
  parent: { name: 'Chiang Mai University', url: 'https://www.cmu.ac.th' },
  sameAs: [],
};

describe('organizationSchema', () => {
  it('says who the team is and where it lives', () => {
    expect(organizationSchema(ORG)).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Enactus CMU',
      url: 'https://enactus-cmu.example/',
    });
  });

  it('puts the team inside the university, not beside it', () => {
    expect(organizationSchema(ORG).parentOrganization).toEqual({
      '@type': 'CollegeOrUniversity',
      name: 'Chiang Mai University',
      url: 'https://www.cmu.ac.th',
    });
  });

  it('leaves sameAs out entirely while the team has given us no accounts', () => {
    expect(organizationSchema(ORG)).not.toHaveProperty('sameAs');
  });

  it('lists the accounts once there are some', () => {
    const links = ['https://www.facebook.com/example', 'https://lin.ee/example'];
    expect(organizationSchema({ ...ORG, sameAs: links }).sameAs).toEqual(links);
  });
});

describe('ancestorPaths', () => {
  it('walks down from the home page to the page itself', () => {
    expect(ancestorPaths('/projects/whywaste')).toEqual([
      '/',
      '/projects',
      '/projects/whywaste',
    ]);
  });

  it('gives the home page only itself', () => {
    expect(ancestorPaths('/')).toEqual(['/']);
  });

  it('gives a top-level page two steps', () => {
    expect(ancestorPaths('/about')).toEqual(['/', '/about']);
  });
});

describe('breadcrumbSchema', () => {
  const crumbs = [
    { name: 'หน้าแรก', url: 'https://enactus-cmu.example/' },
    { name: 'โครงการ', url: 'https://enactus-cmu.example/projects' },
  ];

  it('numbers the trail from one, in order', () => {
    const schema = breadcrumbSchema(crumbs);

    expect(schema).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
    });
    expect(schema?.itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        name: 'หน้าแรก',
        item: 'https://enactus-cmu.example/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'โครงการ',
        item: 'https://enactus-cmu.example/projects',
      },
    ]);
  });

  it('publishes nothing for a trail of one, which says nothing', () => {
    expect(breadcrumbSchema(crumbs.slice(0, 1))).toBeUndefined();
    expect(breadcrumbSchema([])).toBeUndefined();
  });
});

describe('serialiseJsonLd', () => {
  it('is the JSON a parser will read back', () => {
    expect(JSON.parse(serialiseJsonLd(organizationSchema(ORG)))).toEqual(
      organizationSchema(ORG),
    );
  });

  it('cannot close the script element it sits in', () => {
    const escaped = serialiseJsonLd({ name: '</script><img src=x>' });

    expect(escaped).not.toContain('<');
    expect(JSON.parse(escaped)).toEqual({ name: '</script><img src=x>' });
  });
});
