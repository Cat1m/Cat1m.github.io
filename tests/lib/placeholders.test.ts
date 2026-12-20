import { describe, expect, it } from 'vitest';
import { findPlaceholders } from '../../src/lib/resume/placeholders';

describe('findPlaceholders', () => {
  it('fails on leftover [X] placeholder', () => {
    const data = { a: { b: ['ok', 'cut from [X] days'] } };
    expect(findPlaceholders(data)).toEqual(['a.b[1]: [X]']);
  });

  it('catches [x.x]-star, [99.x]% and [5th app]', () => {
    const data = { s: ['a [x.x]-star rating', 'holding [99.x]% crash-free', 'and the [5th app]'] };
    expect(findPlaceholders(data)).toEqual(['s[0]: [x.x]', 's[1]: [99.x]', 's[2]: [5th app]']);
  });

  it('catches [N], [Y] and [Optional] with trailing text', () => {
    const data = { t: '[N] users, [Y] minutes, [Optional] bullet' };
    expect(findPlaceholders(data)).toEqual(['t: [N]', 't: [Y]', 't: [Optional]']);
  });

  it('ignores brackets that are not placeholders', () => {
    expect(findPlaceholders({ a: 'array[0] and [sic]' })).toEqual([]);
  });

  it('returns empty for clean data', () => {
    expect(findPlaceholders({ basics: { name: 'Le Minh Chien' }, n: 3, ok: true, nothing: null })).toEqual([]);
  });
});
