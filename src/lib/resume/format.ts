function formatDate(date: string): string {
  const [year, month] = date.split('-');
  return month ? `${Number(month)}/${year}` : year;
}

export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

export function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function formatRange(start?: string, end?: string): string {
  if (!start && !end) return '';
  if (!start) return formatDate(end!);
  return `${formatDate(start)} – ${end ? formatDate(end) : 'present'}`;
}
