// בניית הודעת הדוא"ל על הודעה חדשה מהציבור. פונקציה טהורה – נבדקת ב-tests/functions/notify.test.ts.

const TYPE_LABEL = {
  eulogy: 'הספד',
  letter: 'זיכרון או מכתב',
  comment: 'תגובה',
};

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// שורת נושא בלי תווי שורה חדשה (מונע הזרקת כותרות) ובאורך סביר.
const oneLine = (s, max = 80) => {
  const t = String(s ?? '').replace(/[\r\n\t]+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
};

/**
 * @param {Record<string, unknown>} s מסמך ההודעה מ-Firestore
 * @param {string} siteUrl כתובת האתר, למשל https://leon-lederman-chess.web.app
 */
export function buildNotification(s, siteUrl) {
  const type = TYPE_LABEL[s.type] ?? 'הודעה';
  const name = oneLine(s.name, 60) || 'ללא שם';
  const adminUrl = `${siteUrl.replace(/\/$/, '')}/admin/submissions`;

  const subject = `הודעה חדשה באתר לאון לדרמן: ${type} מאת ${name}`;

  /** @type {[string, unknown][]} */
  const rows = [
    ['סוג', type],
    ['שם', s.name],
    ['קשר ללאון', s.relation],
    ['כותרת', s.title],
    ['תגובה על', s.targetTitle],
    ['דוא"ל לחזרה', s.email],
  ];
  const filled = rows.filter(([, v]) => typeof v === 'string' && v.trim() !== '');
  const body = String(s.body ?? '');

  const text = [
    ...filled.map(([k, v]) => `${k}: ${v}`),
    '',
    body,
    '',
    'ההודעה ממתינה לאישור ואינה מוצגת באתר.',
    `לאישור, עריכה או מחיקה: ${adminUrl}`,
  ].join('\n');

  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.6">
<h2 style="margin:0 0 12px">${escapeHtml(type)} חדש/ה באתר</h2>
<table style="border-collapse:collapse">${filled
    .map(
      ([k, v]) =>
        `<tr><th style="text-align:right;padding:2px 0 2px 12px;vertical-align:top">${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`,
    )
    .join('')}</table>
<div style="white-space:pre-wrap;border-right:3px solid #ccc;padding:8px 12px;margin:12px 0;background:#f7f7f7">${escapeHtml(body)}</div>
<p>ההודעה ממתינה לאישור ואינה מוצגת באתר.</p>
<p><a href="${escapeHtml(adminUrl)}">לאישור, עריכה או מחיקה בממשק הניהול</a></p>
</div>`;

  const replyTo = typeof s.email === 'string' && s.email.trim() !== '' ? s.email.trim() : undefined;
  return { subject, text, html, replyTo };
}
