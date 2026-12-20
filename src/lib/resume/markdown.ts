import { formatRange } from './format';
import type { PublicResume } from './load';
import { inGroup, type VisibleProject } from './projects';

const bullets = (items: string[] = []) => items.filter(Boolean).map((i) => `- ${i}`);

function projectBlock(p: VisibleProject): string[] {
  const title = p.url ? `[${p.name}](${p.url})` : p.name;
  const tail = [p.description, p.inProgress ? 'In progress' : ''].filter(Boolean).join(', ');
  return [`### ${title}${tail ? `, ${tail}` : ''}`, ...bullets(p.highlights), ''];
}

export function toMarkdown(r: PublicResume): string {
  const { basics } = r;
  const place = [basics.location?.city, basics.location?.countryCode].filter(Boolean).join(', ');
  const links = (basics.profiles ?? []).map((p) => `[${p.network}](${p.url})`);
  const contact = [basics.email, basics.phone, place, ...links].filter(Boolean).join(' · ');

  const lines: string[] = [`# ${basics.name}`];
  if (basics['x-alternateName']) lines.push(`Also written: ${basics['x-alternateName']}`);
  if (basics.label) lines.push('', `**${basics.label}**`);
  if (contact) lines.push('', contact);
  if (basics['x-availability']) lines.push('', basics['x-availability']);
  if (basics.summary) lines.push('', '## Summary', '', basics.summary);

  if (r.work?.length) {
    lines.push('', '## Experience', '');
    for (const w of r.work) {
      const range = formatRange(w.startDate, w.endDate);
      lines.push(`### ${w.position}, ${w.name}${range ? ` (${range})` : ''}`);
      if (w.summary) lines.push('', w.summary);
      lines.push('', ...bullets(w.highlights), '');
    }
  }

  const portfolio = inGroup(r.projects, 'portfolio');
  if (portfolio.length) {
    lines.push('', '## Projects', '');
    portfolio.forEach((p) => lines.push(...projectBlock(p)));
  }

  const openSource = inGroup(r.projects, 'open-source');
  const writing = r.publications ?? [];
  if (openSource.length || writing.length) {
    lines.push('', '## Open Source', '');
    openSource.forEach((p) => lines.push(...projectBlock(p)));
    if (writing.length) {
      lines.push('### Writing', '');
      for (const w of writing) {
        const title = w.url ? `[${w.name}](${w.url})` : w.name;
        const when = formatRange(undefined, w.releaseDate);
        lines.push(`- ${title}${w.publisher ? `, ${w.publisher}` : ''}${when ? ` (${when})` : ''}`);
      }
      lines.push('');
    }
  }

  if (r.education?.length) {
    lines.push('', '## Education', '');
    for (const e of r.education) {
      const degree = [e.studyType, e.area].filter(Boolean).join(', ');
      const when = formatRange(e.startDate, e.endDate);
      lines.push(`- **${e.institution}**${degree ? `, ${degree}` : ''}${when ? ` (${when})` : ''}`);
    }
  }

  const skills = (r.skills ?? []).filter((s) => s.keywords?.length);
  if (skills.length || r.languages?.length || r.certificates?.length) {
    lines.push('', '## Skills', '');
    skills.forEach((s) => lines.push(`- **${s.name}:** ${s.keywords!.join(', ')}`));
    if (r.certificates?.length) {
      const certs = r.certificates.map((c) => `${c.issuer ? `${c.issuer}: ` : ''}${c.name}${c.date ? ` (${formatRange(undefined, c.date)})` : ''}`);
      lines.push(`- **Certifications:** ${certs.join('; ')}`);
    }
    if (r.languages?.length) {
      const langs = r.languages.map((l) => `${l.language}${l.fluency ? ` (${l.fluency})` : ''}`);
      lines.push(`- **Languages:** ${langs.join('; ')}`);
    }
  }

  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

export function toLlmsTxt(r: PublicResume, siteUrl: string): string {
  const { basics } = r;
  const lines = [`# ${basics.name}`];
  if (basics['x-alternateName']) lines.push('', `Also written: ${basics['x-alternateName']}`);
  const intro = basics.summary ?? basics.label;
  if (intro) lines.push('', `> ${intro}`);
  lines.push(
    '',
    '## CV',
    '',
    `- [CV in Markdown](${siteUrl}/cv.md): full CV as plain text`,
    `- [Resume JSON](${siteUrl}/resume.json): same content in JSON Resume format`,
    `- [Printable CV](${siteUrl}/cv/): the HTML version that prints to PDF`,
  );
  return `${lines.join('\n')}\n`;
}
