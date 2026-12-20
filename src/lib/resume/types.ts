export type ProjectStatus = 'planned' | 'building' | 'shipped';
export type ProjectGroup = 'portfolio' | 'open-source';

export interface Profile {
  network: string;
  username?: string;
  url: string;
}

export interface Basics {
  name: string;
  label?: string;
  email?: string;
  phone?: string;
  url?: string;
  summary?: string;
  location?: { city?: string; countryCode?: string };
  profiles?: Profile[];
  'x-availability'?: string;
  'x-alternateName'?: string;
}

export interface WorkEntry {
  name: string;
  position: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  summary?: string;
  highlights?: string[];
}

export interface EducationEntry {
  institution: string;
  area?: string;
  studyType?: string;
  startDate?: string;
  endDate?: string;
}

export interface CertificateEntry {
  name: string;
  issuer?: string;
  date?: string;
}

export interface PublicationEntry {
  name: string;
  publisher?: string;
  releaseDate?: string;
  url?: string;
  summary?: string;
}

export interface SkillGroup {
  name: string;
  keywords?: string[];
}

export interface LanguageEntry {
  language: string;
  fluency?: string;
}

export interface ResumeProject {
  name: string;
  description?: string;
  highlights?: string[];
  keywords?: string[];
  startDate?: string;
  endDate?: string;
  url?: string;
  'x-status': ProjectStatus;
  'x-group': ProjectGroup;
}

export interface Resume {
  basics: Basics;
  work?: WorkEntry[];
  education?: EducationEntry[];
  certificates?: CertificateEntry[];
  publications?: PublicationEntry[];
  skills?: SkillGroup[];
  languages?: LanguageEntry[];
  projects?: ResumeProject[];
}
