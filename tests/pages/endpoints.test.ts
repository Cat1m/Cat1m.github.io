import { describe, expect, it } from 'vitest';
import { GET as resumeJson } from '../../src/pages/resume.json';
import { GET as cvMd } from '../../src/pages/cv.md';
import { GET as llms } from '../../src/pages/llms.txt';
import { GET as robots } from '../../src/pages/robots.txt';

const call = (handler: unknown) => (handler as () => Response)();

describe('machine-readable endpoints', () => {
  it('resume.json endpoint omits hidden projects', async () => {
    const body = await call(resumeJson).text();
    const data = JSON.parse(body);
    expect(data.basics.name).toBe('Le Minh Chien');
    expect(body).not.toContain('FieldSales Offline');
    expect(body).not.toContain('fieldsales_offline');
    expect(body).not.toContain('x-status');
  });

  it('endpoints declare utf-8', () => {
    const types = [resumeJson, cvMd, llms, robots].map((h) => call(h).headers.get('Content-Type'));
    expect(types[0]).toBe('application/json; charset=utf-8');
    expect(types[1]).toBe('text/markdown; charset=utf-8');
    expect(types[2]).toBe('text/plain; charset=utf-8');
    expect(types[3]).toBe('text/plain; charset=utf-8');
  });

  it('text endpoints keep Vietnamese characters', async () => {
    expect(await call(cvMd).text()).toContain('Lê Minh Chiến');
    expect(await call(llms).text()).toContain('Lê Minh Chiến');
  });

  it('robots.txt allows crawling and points at the sitemap', async () => {
    const txt = await call(robots).text();
    expect(txt).toContain('Allow: /');
    expect(txt).toContain('Sitemap: https://cat1m.github.io/sitemap-index.xml');
  });
});
