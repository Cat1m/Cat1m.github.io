import type { ProjectGroup, ResumeProject } from './types';

export interface VisibleProject extends Omit<ResumeProject, 'x-status'> {
  inProgress: boolean;
}

export function inGroup(projects: VisibleProject[], group: ProjectGroup): VisibleProject[] {
  return projects.filter((p) => p['x-group'] === group);
}

export function visibleProjects(projects: ResumeProject[] | undefined): VisibleProject[] {
  const visible: VisibleProject[] = [];
  for (const project of projects ?? []) {
    const { 'x-status': status, ...rest } = project;
    if (status === 'planned') continue;
    if (status === 'building') {
      const { url: _url, ...withoutLinks } = rest;
      visible.push({ ...withoutLinks, inProgress: true });
    } else {
      visible.push({ ...rest, inProgress: false });
    }
  }
  return visible;
}
