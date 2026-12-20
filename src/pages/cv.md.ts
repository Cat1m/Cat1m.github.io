import type { APIRoute } from 'astro';
import { loadResume } from '../lib/resume/load';
import { toMarkdown } from '../lib/resume/markdown';

export const GET: APIRoute = () =>
  new Response(toMarkdown(loadResume()), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
