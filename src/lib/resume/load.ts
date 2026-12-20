import resumeJson from '../../data/resume.json';
import { findPlaceholders } from './placeholders';
import { visibleProjects, type VisibleProject } from './projects';
import { validateResume } from './schema';
import type { Resume } from './types';

export type PublicResume = Omit<Resume, 'projects'> & { projects: VisibleProject[] };

export function loadResume(raw: unknown = resumeJson): PublicResume {
  const resume = validateResume(raw);
  const placeholders = findPlaceholders(resume);
  if (placeholders.length > 0) {
    throw new Error(`resume.json has unfilled placeholders:\n${placeholders.map((p) => `  ${p}`).join('\n')}`);
  }
  return { ...resume, projects: visibleProjects(resume.projects) };
}
