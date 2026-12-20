import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const dist = join(process.cwd(), 'dist');
const read = (rel: string) => readFileSync(join(dist, rel), 'utf8');
const bullets = (html: string) => [...html.matchAll(/<li(?:\s[^>]*)?>(.*?)<\/li>/gs)].map((m) => m[1]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe('cv page', () => {
  it('cv contains the same experience bullets as home', () => {
    const cv = bullets(read('cv/index.html'));
    expect(cv.length).toBeGreaterThan(5);
    expect(cv).toEqual(bullets(read('index.html')));
  });

  it('cv hides the screen-only hint in print css', () => {
    expect(read('cv/index.html')).toContain('screen-only');
    const css = walk(dist)
      .filter((f) => /\.(css|html)$/.test(f))
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n');
    expect(css).toMatch(/@page\s*\{[^}]*size:\s*A4/);
    expect(css).toMatch(/@media print[^{]*\{[^]*\.screen-only[^}]*display:\s*none/);
  });

  it('cv has no placeholder, Expert or undefined', () => {
    const html = read('cv/index.html');
    expect(html).not.toMatch(/expert/i);
    expect(html).not.toMatch(/\[(X|N|Y|x\.x|99\.x|5th app|Optional)/);
    expect(html).not.toContain('undefined');
  });
});

describe('404 page', () => {
  it('404 page links back home', () => {
    const html = read('404.html');
    expect(html).toContain('href="/"');
    expect(html).toContain('noindex');
  });
});
