import { describe, expect, it } from 'vitest';
import { loadResume } from '../../src/lib/resume/load';

const base = { basics: { name: 'A' } };

describe('loadResume', () => {
  it('fails the build on leftover placeholder', () => {
    const raw = { ...base, work: [{ name: 'Co', position: 'Dev', highlights: ['cut setup from [X] days'] }] };
    expect(() => loadResume(raw)).toThrow(/unfilled placeholders[\s\S]*\[X\]/);
  });

  it('fails on a resume that breaks the schema before checking placeholders', () => {
    expect(() => loadResume({ basics: { name: 'A', email: 42 } })).toThrow(/breaks JSON Resume schema/);
  });

  it('hides planned projects in the public resume', () => {
    const raw = {
      ...base,
      projects: [
        { name: 'Hidden', 'x-status': 'planned', 'x-group': 'portfolio' },
        { name: 'Shown', 'x-status': 'shipped', 'x-group': 'open-source' },
      ],
    };
    expect(loadResume(raw).projects.map((p) => p.name)).toEqual(['Shown']);
  });

  it('gives an empty projects array when the resume has none', () => {
    expect(loadResume(base).projects).toEqual([]);
  });

  it('loads the real resume.json', () => {
    const resume = loadResume();
    const text = JSON.stringify(resume);
    expect(resume.basics.name).toBe('Le Minh Chien');
    expect(text).not.toMatch(/\[(X|N|Y|x\.x|99\.x|5th app|Optional)/);
    expect(text).not.toMatch(/expert/i);
    expect(text).not.toContain('undefined');
  });
});
