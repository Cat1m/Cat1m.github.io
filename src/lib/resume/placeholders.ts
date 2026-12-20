const PLACEHOLDER = /\[(X|N|Y|x\.x|99\.x|5th app|Optional)[^\]]*\]/g;

export function findPlaceholders(data: unknown, path = ''): string[] {
  if (typeof data === 'string') {
    return [...data.matchAll(PLACEHOLDER)].map((m) => `${path}: [${m[1]}]`);
  }
  if (Array.isArray(data)) {
    return data.flatMap((item, i) => findPlaceholders(item, `${path}[${i}]`));
  }
  if (data && typeof data === 'object') {
    return Object.entries(data).flatMap(([key, value]) =>
      findPlaceholders(value, path ? `${path}.${key}` : key),
    );
  }
  return [];
}
