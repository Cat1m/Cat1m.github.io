import { describe, expect, it } from 'vitest';
import { displayUrl, formatRange, hostOf } from '../../src/lib/resume/format';

describe('url helpers', () => {
  it('displayUrl strips protocol, www and trailing slash', () => {
    expect(displayUrl('https://www.linkedin.com/in/cat1m/')).toBe('linkedin.com/in/cat1m');
    expect(displayUrl('https://github.com/Cat1m')).toBe('github.com/Cat1m');
  });

  it('hostOf returns only the host', () => {
    expect(hostOf('https://pub.dev/packages/emv_qr_builder')).toBe('pub.dev');
    expect(hostOf('not a url')).toBe('');
  });
});

describe('formatRange', () => {
  it('shows present for an open-ended role', () => {
    expect(formatRange('2023-09', undefined)).toBe('9/2023 – present');
  });

  it('formats a closed range without zero padding', () => {
    expect(formatRange('2019-10', '2023-04')).toBe('10/2019 – 4/2023');
  });

  it('shows only the end year when there is no start', () => {
    expect(formatRange(undefined, '2023')).toBe('2023');
  });

  it('returns an empty string without dates', () => {
    expect(formatRange(undefined, undefined)).toBe('');
  });
});
