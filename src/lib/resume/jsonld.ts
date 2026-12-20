import type { PublicResume } from './load';

export function toJsonLd(r: PublicResume, siteUrl: string): object {
  const { basics } = r;
  const sameAs = (basics.profiles ?? []).map((p) => p.url);
  const person = {
    '@type': 'Person',
    name: basics.name,
    url: siteUrl,
    ...(basics['x-alternateName'] && { alternateName: basics['x-alternateName'] }),
    ...(basics.label && { jobTitle: basics.label }),
    ...(basics.email && { email: basics.email }),
    ...(sameAs.length > 0 && { sameAs }),
  };
  return { '@context': 'https://schema.org', '@type': 'ProfilePage', url: siteUrl, mainEntity: person };
}
