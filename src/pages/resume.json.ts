import type { APIRoute } from 'astro';
import { loadResume } from '../lib/resume/load';

export const GET: APIRoute = () => {
  const { projects, ...rest } = loadResume();
  const body = { ...rest, projects: projects.map(({ inProgress, ...p }) => ({ ...p, ...(inProgress && { 'x-inProgress': true }) })) };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
