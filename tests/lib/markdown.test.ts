import { describe, expect, it } from 'vitest';
import { loadResume } from '../../src/lib/resume/load';
import { toLlmsTxt, toMarkdown } from '../../src/lib/resume/markdown';

const minimal = loadResume({ basics: { name: 'A' } });

const withProjects = loadResume({
  basics: { name: 'A', 'x-alternateName': 'Lê Minh Chiến' },
  work: [{ name: 'Co', position: 'Dev', startDate: '2023-09', highlights: ['Did a thing'] }],
  projects: [
    { name: 'Live', url: 'https://github.com/x/live', 'x-status': 'building', 'x-group': 'portfolio' },
    { name: 'Out', url: 'https://github.com/x/out', 'x-status': 'shipped', 'x-group': 'open-source' },
    { name: 'Later', url: 'https://github.com/x/later', 'x-status': 'planned', 'x-group': 'portfolio' },
  ],
});

describe('toMarkdown', () => {
  it('cv.md contains every visible section', () => {
    const md = toMarkdown(loadResume());
    for (const heading of ['# Le Minh Chien', '## Summary', '## Experience', '## Education', '## Skills']) {
      expect(md).toContain(heading);
    }
    expect(md).toContain('Hong Hung Hospital patient app');
    expect(md).toContain('9/2023 – present');
  });

  it('markdown omits Projects section when no project is visible', () => {
    expect(toMarkdown(loadResume())).not.toContain('## Projects');
  });

  it('markdown omits Open Source section when empty', () => {
    expect(toMarkdown(minimal)).not.toContain('## Open Source');
  });

  it('markdown never prints undefined or empty bullets', () => {
    const md = toMarkdown(minimal);
    expect(md).not.toContain('undefined');
    expect(md).not.toMatch(/^- *$/m);
    expect(md).not.toContain('[]()');
  });

  it('keeps the Vietnamese spelling of the name', () => {
    expect(toMarkdown(withProjects)).toContain('Lê Minh Chiến');
  });

  it('building project shows In progress and never its url', () => {
    const md = toMarkdown(withProjects);
    expect(md).toContain('Live');
    expect(md).toContain('In progress');
    expect(md).not.toContain('github.com/x/live');
    expect(md).toContain('github.com/x/out');
    expect(md).not.toContain('Later');
  });
});

describe('toLlmsTxt', () => {
  it('links the machine-readable versions', () => {
    const txt = toLlmsTxt(loadResume(), 'https://cat1m.github.io');
    expect(txt.startsWith('# Le Minh Chien')).toBe(true);
    expect(txt).toContain('https://cat1m.github.io/cv.md');
    expect(txt).toContain('https://cat1m.github.io/resume.json');
    expect(txt).toContain('https://cat1m.github.io/cv');
  });

  it('intro uses the summary alone, and the label only when there is no summary', () => {
    const base = { basics: { name: 'A', label: 'Dev' } };
    const withSummary = loadResume({ basics: { ...base.basics, summary: 'Builds apps.' } });
    expect(toLlmsTxt(withSummary, 'https://x.y')).toContain('> Builds apps.\n');
    expect(toLlmsTxt(withSummary, 'https://x.y')).not.toContain('Dev. Builds');
    expect(toLlmsTxt(loadResume(base), 'https://x.y')).toContain('> Dev\n');
  });

  it('building project url never appears', () => {
    expect(toLlmsTxt(withProjects, 'https://cat1m.github.io')).not.toContain('github.com/x/live');
  });
});
