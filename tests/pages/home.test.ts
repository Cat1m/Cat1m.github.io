import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const dist = join(process.cwd(), 'dist');
const home = () => readFileSync(join(dist, 'index.html'), 'utf8');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe('home page', () => {
  it('home renders full content without JavaScript', () => {
    const html = home();
    expect(html).toContain('Le Minh Chien');
    expect(html).toContain('Hong Hung Hospital patient app');
    expect(html).toContain('9/2023 – present');
    const scripts = html.match(/<script\b[^>]*>/g) ?? [];
    expect(scripts.every((s) => s.includes('application/ld+json'))).toBe(true);
  });

  it('home has no Expert and no placeholder', () => {
    const html = home();
    expect(html).not.toMatch(/expert/i);
    expect(html).not.toMatch(/\[(X|N|Y|x\.x|99\.x|5th app|Optional)/);
    expect(html).not.toContain('undefined');
  });

  it('home omits empty Projects heading when nothing is visible', () => {
    expect(home()).not.toMatch(/<h2[^>]*>\s*Projects\s*</);
  });

  it('home shows shipped open source and writing', () => {
    const html = home();
    expect(html).toMatch(/<h2[^>]*>\s*Open Source\s*</);
    expect(html).toContain('emv_qr_builder');
    expect(html).toContain('7 Flutter Patterns');
  });

  it('home never links a planned project', () => {
    expect(home()).not.toContain('fieldsales_offline');
  });

  it('home links to the printable cv and the machine-readable files', () => {
    const html = home();
    expect(html).toContain('href="/cv"');
    expect(html).toContain('href="/cv.md"');
  });

  it('build ships the vietnamese font subset', () => {
    const css = walk(dist)
      .filter((f) => /\.(css|html)$/.test(f))
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n');
    expect(css).toMatch(/U\+1EA0-1EF9/i);
  });
});
