const longDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: Date, style: 'long' | 'short' = 'long'): string {
  if (style === 'long') {
    return longDateFormatter.format(date);
  }

  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${month}.${day}`;
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function tagAnchor(tag: string): string {
  return tag.trim().replace(/\s+/g, '-').replace(/[#?/]/g, '-');
}
