/** Facts about the site and its author, for metadata and structured data. */
export const SITE = {
  url: 'https://oddlyspaced.dev',
  name: 'oddlyspaced',
  author: 'Hardik Srivastava',
  handle: 'oddlyspaced',
  jobTitle: 'Senior Engineer',
  employer: { name: 'Swish', url: 'https://justswish.in' },
  description:
    'Hardik Srivastava (oddlyspaced) is a Senior Engineer at Swish. Experiments, learnings and open source work, including the experiments that did not work out.',
  sameAs: ['https://github.com/oddlyspaced', 'https://www.linkedin.com/in/srivastavahardik/'],
  image: '/og.png',
} as const;

export const personId = `${SITE.url}/#person`;
export const websiteId = `${SITE.url}/#website`;

export function personNode() {
  return {
    '@type': 'Person',
    '@id': personId,
    name: SITE.author,
    alternateName: SITE.handle,
    url: `${SITE.url}/`,
    jobTitle: SITE.jobTitle,
    worksFor: { '@type': 'Organization', name: SITE.employer.name, url: SITE.employer.url },
    sameAs: SITE.sameAs,
  };
}

export function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${SITE.url}/`,
    name: SITE.name,
    description: SITE.description,
    inLanguage: 'en',
    publisher: { '@id': personId },
    author: { '@id': personId },
  };
}
