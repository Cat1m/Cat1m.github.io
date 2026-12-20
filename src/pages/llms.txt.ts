import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { loadResume } from '../lib/resume/load';
import { toLlmsTxt } from '../lib/resume/markdown';

export const GET: APIRoute = () =>
  new Response(toLlmsTxt(loadResume(), SITE.url), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
