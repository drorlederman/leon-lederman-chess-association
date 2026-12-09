/** תאריך היום (ישראל) בפורמט YYYY-MM-DD */
export function todayIso(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(v: unknown): v is string {
  return typeof v === 'string' && ISO_RE.test(v);
}

/** "12 בדצמבר 2026" */
export function formatDate(iso?: string): string {
  if (!isIsoDate(iso)) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('he-IL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatDateRange(start?: string, end?: string): string {
  if (!isIsoDate(start)) return '';
  if (!isIsoDate(end) || end === start) return formatDate(start);
  return `${formatDate(start)} – ${formatDate(end)}`;
}
