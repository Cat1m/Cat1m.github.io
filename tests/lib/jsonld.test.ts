import { describe, expect, it } from 'vitest';
import { toJsonLd } from '../../src/lib/resume/jsonld';
import { loadResume } from '../../src/lib/resume/load';

const resume = loadResume({
  basics: {
    name: 'Le Minh Chien',
    label: 'Senior Mobile Developer (Flutter)',
    email: 'a@b.c',
    profiles: [
      { network: 'GitHub', url: 'https://github.com/Cat1m' },
      { network: 'LinkedIn', url: 'https://www.linkedin.com/in/cat1m/' },
    ],
    'x-alternateName': 'Lê Minh Chiến',
  },
  projects: [{ name: 'Live', url: 'https://github.com/x/live', 'x-status': 'building', 'x-group': 'portfolio' }],
});

describe('toJsonLd', () => {
  it('person json-ld lists profiles in sameAs', () => {
    const ld = toJsonLd(resume, 'https://cat1m.github.io') as any;
    expect(ld['@type']).toBe('ProfilePage');
    expect(ld.mainEntity['@type']).toBe('Person');
    expect(ld.mainEntity.sameAs).toEqual(['https://github.com/Cat1m', 'https://www.linkedin.com/in/cat1m/']);
    expect(ld.mainEntity.jobTitle).toBe('Senior Mobile Developer (Flutter)');
  });

  it('json-ld keeps Vietnamese alternateName', () => {
    const ld = toJsonLd(resume, 'https://cat1m.github.io') as any;
    expect(ld.mainEntity.alternateName).toBe('Lê Minh Chiến');
  });

  it('json-ld never contains a building project url', () => {
    expect(JSON.stringify(toJsonLd(resume, 'https://cat1m.github.io'))).not.toContain('github.com/x/live');
  });

  it('json-ld omits optional fields that are missing', () => {
    const ld = toJsonLd(loadResume({ basics: { name: 'A' } }), 'https://cat1m.github.io');
    expect(JSON.stringify(ld)).not.toContain('undefined');
    expect((ld as any).mainEntity).not.toHaveProperty('sameAs');
  });
});
