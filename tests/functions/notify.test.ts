import { describe, expect, it } from 'vitest';
// @ts-expect-error – מודול JS של Cloud Functions, בלי הגדרות טיפוסים
import { buildNotification } from '../../functions/format.js';

const SITE = 'https://example.web.app/';

describe('buildNotification', () => {
  it('builds a Hebrew notification with all filled fields and an admin link', () => {
    const m = buildNotification(
      { type: 'eulogy', name: 'דנה', relation: 'תלמידה', title: 'למורה', body: 'שורה 1\nשורה 2', email: 'a@b.co' },
      SITE,
    );
    expect(m.subject).toBe('הודעה חדשה באתר לאון לדרמן: הספד מאת דנה');
    expect(m.text).toContain('קשר ללאון: תלמידה');
    expect(m.text).toContain('שורה 1\nשורה 2');
    expect(m.text).toContain('https://example.web.app/admin/submissions');
    expect(m.replyTo).toBe('a@b.co');
    expect(m.html).toContain('dir="rtl"');
  });

  it('omits empty fields and reply-to when there is no email', () => {
    const m = buildNotification({ type: 'comment', name: 'יוסי', body: 'תודה', targetTitle: 'הספד FIDE' }, SITE);
    expect(m.text).toContain('תגובה על: הספד FIDE');
    expect(m.text).not.toContain('קשר ללאון');
    expect(m.text).not.toContain('דוא"ל');
    expect(m.replyTo).toBeUndefined();
  });

  it('escapes HTML and strips newlines from the subject', () => {
    const m = buildNotification({ type: 'letter', name: 'x\r\nBcc: evil@x.y', body: '<script>alert(1)</script>' }, SITE);
    expect(m.subject).not.toMatch(/[\r\n]/);
    expect(m.html).not.toContain('<script>');
    expect(m.html).toContain('&lt;script&gt;');
  });
});
