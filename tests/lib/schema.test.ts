import { describe, expect, it } from 'vitest';
import { validateResume } from '../../src/lib/resume/schema';

describe('validateResume', () => {
  it('accepts a minimal valid resume', () => {
    const data = { basics: { name: 'A' } };
    expect(validateResume(data)).toEqual(data);
  });

  it('accepts x- extension keys on projects', () => {
    const data = {
      basics: { name: 'A' },
      projects: [{ name: 'P', 'x-status': 'shipped', 'x-group': 'portfolio' }],
    };
    expect(() => validateResume(data)).not.toThrow();
  });

  it('rejects resume that breaks JSON Resume schema', () => {
    const data = { basics: { name: 'A', email: 42 } };
    expect(() => validateResume(data)).toThrow(/breaks JSON Resume schema.*basics/s);
  });
});
