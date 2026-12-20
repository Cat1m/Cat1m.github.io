import { describe, expect, it } from 'vitest';
import { visibleProjects } from '../../src/lib/resume/projects';
import type { ResumeProject } from '../../src/lib/resume/types';

const project = (over: Partial<ResumeProject>): ResumeProject => ({
  name: 'P',
  'x-status': 'shipped',
  'x-group': 'portfolio',
  ...over,
});

describe('visibleProjects', () => {
  it('hides planned projects', () => {
    const result = visibleProjects([project({ name: 'A', 'x-status': 'planned' }), project({ name: 'B' })]);
    expect(result.map((p) => p.name)).toEqual(['B']);
  });

  it('shows building project without links', () => {
    const [p] = visibleProjects([
      project({ name: 'A', 'x-status': 'building', url: 'https://github.com/x/y' }),
    ]);
    expect(p.inProgress).toBe(true);
    expect('url' in p).toBe(false);
    expect(JSON.stringify(p)).not.toContain('github.com');
  });

  it('shows shipped project with link', () => {
    const [p] = visibleProjects([project({ url: 'https://github.com/x/y' })]);
    expect(p.inProgress).toBe(false);
    expect(p.url).toBe('https://github.com/x/y');
    expect('x-status' in p).toBe(false);
  });

  it('keeps the original order and does not mutate the input', () => {
    const input = [project({ name: 'A', url: 'u' }), project({ name: 'B', 'x-status': 'building', url: 'v' })];
    const copy = structuredClone(input);
    expect(visibleProjects(input).map((p) => p.name)).toEqual(['A', 'B']);
    expect(input).toEqual(copy);
  });

  it('returns empty array for undefined', () => {
    expect(visibleProjects(undefined)).toEqual([]);
  });
});
