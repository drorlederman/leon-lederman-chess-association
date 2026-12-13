import { expect, test, type Page } from '@playwright/test';
import { adminDb, fileExists, fileUrl, resetEmulators, run } from './helpers';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNgYGD4z8DAwMDAwMDAAAANBAEB7sZJ1wAAAABJRU5ErkJggg==',
  'base64',
);

async function signIn(page: Page, email: string, sub: string) {
  await page.goto('/admin');
  await expect(page.getByRole('button', { name: 'התחברות עם Google' })).toBeVisible();
  await page.waitForFunction(() => '__emulatorSignIn' in window);
  await page.evaluate(([e, s]) => (window as any).__emulatorSignIn(e, s), [email, sub]);
}

async function signInAsAdmin(page: Page) {
  await signIn(page, 'dror.lederman@gmail.com', 'initial-admin');
  const gate = page.getByRole('heading', { name: 'אין הרשאת ניהול' });
  const dash = page.getByRole('heading', { level: 1, name: 'סקירה' });
  await expect(gate.or(dash)).toBeVisible();
  if (await gate.isVisible()) {
    run('node scripts/set-admin.mjs dror.lederman@gmail.com');
    await page.getByRole('button', { name: 'בדיקה חוזרת' }).click();
  }
  await expect(dash).toBeVisible();
}

test.beforeAll(async () => {
  await resetEmulators();
});

test('משתמש ללא הרשאה אינו נכנס לממשק הניהול', async ({ page }) => {
  await signIn(page, 'visitor@example.com', 'visitor-1');
  await expect(page.getByRole('heading', { name: 'אין הרשאת ניהול' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'ניווט ניהול' })).toHaveCount(0);
});

test('מנהל שומר טיוטה, מפרסם ומבטל פרסום — כולל תמונה', async ({ page, request }) => {
  // 1. התחברות לפני מתן הרשאה
  await signIn(page, 'dror.lederman@gmail.com', 'initial-admin');
  await expect(page.getByRole('heading', { name: 'אין הרשאת ניהול' })).toBeVisible();

  // 2. מתן הרשאה מצד שרת (Admin SDK) ובדיקה חוזרת
  const out = run('node scripts/set-admin.mjs dror.lederman@gmail.com');
  expect(out).toContain('הוענקה הרשאת ניהול');
  await page.getByRole('button', { name: 'בדיקה חוזרת' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'סקירה' })).toBeVisible();

  // 3. יצירת הודעה חדשה עם תמונה ושמירה כטיוטה
  await page.getByRole('navigation', { name: 'ניווט ניהול' }).getByRole('link', { name: 'הודעות', exact: true }).click();
  await page.getByRole('link', { name: 'הוספת הודעה' }).click();
  // שדות מומלצים ריקים מסומנים "להשלמה" בממשק הניהול בלבד
  await expect(page.getByText('להשלמה').first()).toBeVisible();
  await page.getByLabel(/^כותרת/).fill('הודעת בדיקה אוטומטית');
  await page.getByLabel('תוכן ההודעה').fill('גוף ההודעה לבדיקה.');
  await page.locator('input[type=file]').setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.getByLabel(/טקסט חלופי/)).toBeVisible();

  // פרסום ללא טקסט חלופי נחסם
  await page.getByRole('button', { name: 'פרסום' }).click();
  await expect(page.getByRole('alert')).toContainText('טקסט חלופי');

  await page.getByLabel(/טקסט חלופי/).fill('תמונת בדיקה');
  await page.getByRole('button', { name: 'שמירת טיוטה' }).click();
  await expect(page.getByText('הטיוטה נשמרה')).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/announcements\/[\w-]+$/);
  const id = page.url().split('/').pop()!;

  const db = adminDb();
  let snap = await db.collection('announcements').doc(id).get();
  expect(snap.get('status')).toBe('draft');
  const draftPath: string = snap.get('image.path');
  expect(snap.get('files')).toEqual([draftPath.split('/').pop()]);

  // תצוגה מקדימה
  await page.getByRole('button', { name: 'תצוגה מקדימה' }).click();
  const preview = page.getByRole('region', { name: 'תצוגה מקדימה' });
  await expect(preview.getByRole('heading', { name: 'הודעת בדיקה אוטומטית' })).toBeVisible();
  await expect(preview.getByRole('img', { name: 'תמונת בדיקה' })).toBeVisible();
  await page.getByRole('button', { name: 'חזרה לעריכה' }).click();

  // מבקר: הטיוטה והתמונה שלה אינן נגישות
  const visitor = await page.context().browser()!.newContext();
  const vpage = await visitor.newPage();
  await vpage.goto(`/announcements/${id}`);
  await expect(vpage.getByRole('heading', { name: 'העמוד לא נמצא' })).toBeVisible();
  expect((await request.get(fileUrl(draftPath))).status()).toBe(403);

  // 4. פרסום
  await page.getByRole('button', { name: 'פרסום' }).click();
  await expect(page.getByText('התוכן פורסם')).toBeVisible();
  snap = await db.collection('announcements').doc(id).get();
  expect(snap.get('status')).toBe('published');
  expect(snap.get('publishDate')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  await vpage.goto(`/announcements/${id}`);
  await expect(vpage.getByRole('heading', { level: 1, name: 'הודעת בדיקה אוטומטית' })).toBeVisible();
  await expect(vpage.getByRole('img', { name: 'תמונת בדיקה' })).toBeVisible();
  expect((await request.get(fileUrl(draftPath))).status()).toBe(200);
  await vpage.goto('/announcements');
  await expect(vpage.getByRole('link', { name: 'הודעת בדיקה אוטומטית' })).toBeVisible();

  // 5. ביטול פרסום — התוכן והקובץ אינם נגישים; הקובץ הועבר לנתיב חדש
  await page.getByRole('button', { name: 'ביטול פרסום' }).click();
  await expect(page.getByText('הפרסום בוטל')).toBeVisible();
  snap = await db.collection('announcements').doc(id).get();
  expect(snap.get('status')).toBe('draft');
  const rotatedPath: string = snap.get('image.path');
  expect(rotatedPath).not.toBe(draftPath);
  expect((await request.get(fileUrl(draftPath))).status()).toBe(403);
  // הקובץ הישן נמחק בפועל — כך שגם קישור הורדה עם token שנחשף בעבר לא יעבוד
  expect(await fileExists(draftPath)).toBe(false);
  expect(await fileExists(rotatedPath)).toBe(true);
  expect((await request.get(fileUrl(rotatedPath))).status()).toBe(403);
  await vpage.goto(`/announcements/${id}`);
  await expect(vpage.getByRole('heading', { name: 'העמוד לא נמצא' })).toBeVisible();

  // המנהל עדיין רואה את התמונה בטיוטה
  await expect(page.locator('.image-field-preview img')).toBeVisible();
  await visitor.close();
});

test('מנהל עורך עמוד אודות עם פרטי קשר', async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto('/admin/pages/about');
  await page.getByLabel(/דוא"ל ציבורי/).fill('contact@example.org');
  await page.getByRole('button', { name: 'שמירה ועדכון באתר' }).click();
  await expect(page.getByText('השינויים נשמרו')).toBeVisible();
  await page.goto('/about');
  const link = page.getByRole('link', { name: 'contact@example.org' });
  await expect(link).toHaveAttribute('href', 'mailto:contact@example.org');
  await expect(link).toHaveAttribute('dir', 'ltr');
});

test('מנהל מייבא משחקים מקובץ PGN ומפרסם', async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto('/admin/games');
  await page.getByRole('link', { name: 'ייבוא מקובץ PGN' }).click();
  const pgn = [
    '[Event "Israel Ch"]\n[Date "1976.05.01"]\n[White "Lederman, Leon"]\n[Black "Test, Opponent"]\n[Result "1-0"]\n\n1. d4 d5 2. c4 e6 1-0',
    '[Event "Olympiad"]\n[Date "1976.10.30"]\n[White "Other, Player"]\n[Black "Lederman, Leon"]\n[Result "0-1"]\n\n1. e4 c5 0-1',
    '[Event "Broken"]\n\n1. e4 e5 2. Ke3 Ke6 3. Kxe5 *',
  ].join('\n\n');
  await page.getByLabel('או הדבקת PGN').fill(pgn);
  await expect(page.getByText('נמצאו 3 משחקים, מתוכם 2 תקינים.')).toBeVisible();
  await page.getByLabel('לפרסם מיד').check();
  await page.getByRole('button', { name: 'ייבוא 2 משחקים' }).click();
  await expect(page.getByText('יובאו 2 משחקים')).toBeVisible();

  await page.goto('/memorial/games');
  await expect(page.getByRole('link', { name: /Lederman – Test, Israel Ch 1976/ })).toBeVisible();
  await page.getByRole('link', { name: /Other – Lederman/ }).click();
  await expect(page.locator('dl.details')).toContainText('Olympiad');
});

test('מנהל עורך פתיחה: אימות מסעים ושדה הסבר לכל מסע', async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto('/admin/openings/new');
  await page.getByLabel(/שם הפתיחה בעברית/).fill('פתיחת בדיקה');
  await page.getByLabel(/^המסעים/).fill('1. e4 e5 2. Ke3');
  await expect(page.getByText(/שגיאה:/)).toBeVisible();
  await page.getByLabel(/^המסעים/).fill('1. e4 e5 2. Nf3');
  await expect(page.getByText('✓ 3 חצאי מסעים חוקיים')).toBeVisible();
  await page.getByLabel('1. e4').fill('הסבר למסע הראשון');
  await page.getByRole('button', { name: 'פרסום' }).click();
  await expect(page.getByText('התוכן פורסם')).toBeVisible();
  const id = page.url().split('/').pop();
  await page.goto(`/openings/${id}`);
  await page.getByRole('button', { name: /מסע הבא/ }).click();
  await expect(page.locator('.viewer-note')).toContainText('הסבר למסע הראשון');
});

test('הודעות מהציבור: מבקר שולח הספד ותגובה, הם מוצגים רק אחרי אישור מנהל', async ({ page, browser }) => {
  const visitor = await (await browser.newContext()).newPage();

  // מבקר שולח הספד מעמוד הזיכרון
  await visitor.goto('/memorial');
  const share = visitor.locator('#share');
  await share.getByRole('button', { name: 'שליחה' }).click();
  await expect(share.getByText('נא לכתוב שם')).toBeVisible();
  await share.getByLabel(/^שם/).fill('רות כהן');
  await share.getByLabel('קשר ללאון').fill('תלמידה');
  await share.getByLabel('כותרת').fill('המורה שלימד אותי לחשוב');
  await share.getByLabel(/^הדברים/).fill('לאון לימד אותי שחמט ולימד אותי סבלנות.');
  await share.getByLabel('דוא"ל').fill('ruth@example.com');
  await share.getByLabel(/אני מסכים/).check();
  await share.getByRole('button', { name: 'שליחה' }).click();
  await expect(share.getByText('הדברים התקבלו')).toBeVisible();

  // מבקר מגיב להספד קיים
  await visitor.goto('/memorial/eulogies/demo-eulogy');
  await visitor.getByText('הוספת תגובה').click();
  const form = visitor.getByRole('form', { name: 'הוספת תגובה' });
  await form.getByLabel(/^שם/).fill('דוד לוי');
  await form.getByLabel(/^התגובה/).fill('יהי זכרו ברוך.');
  await form.getByLabel(/אני מסכים/).check();
  await form.getByRole('button', { name: 'שליחת התגובה' }).click();
  await expect(visitor.getByText('הדברים התקבלו')).toBeVisible();

  // עדיין לא מוצג באתר
  await visitor.goto('/memorial');
  await expect(visitor.getByText('המורה שלימד אותי לחשוב')).toHaveCount(0);

  // מנהל מאשר
  await signInAsAdmin(page);
  await expect(page.getByRole('link', { name: /2 הודעות ממתינות/ })).toBeVisible();
  await page.getByRole('navigation', { name: 'ניווט ניהול' }).getByRole('link', { name: 'הודעות מהציבור' }).click();
  await expect(page.getByText('ruth@example.com')).toBeVisible();
  const ruth = page.locator('.submission', { hasText: 'רות כהן' });
  await ruth.getByRole('button', { name: 'אישור ופרסום' }).click();
  await expect(page.getByText('ההודעה של רות כהן פורסמה.')).toBeVisible();
  await page.locator('.submission', { hasText: 'דוד לוי' }).getByRole('button', { name: 'אישור ופרסום' }).click();
  await expect(page.getByText('אין הודעות ממתינות.')).toBeVisible();

  // מוצג באתר, בלי הדוא"ל
  await visitor.goto('/memorial');
  await visitor.locator('#eulogies').getByRole('link', { name: 'המורה שלימד אותי לחשוב' }).click();
  await expect(visitor.getByText('רות כהן, תלמידה')).toBeVisible();
  await expect(visitor.getByText('ruth@example.com')).toHaveCount(0);
  await visitor.goto('/memorial/eulogies/demo-eulogy');
  await expect(visitor.locator('.comment', { hasText: 'דוד לוי' })).toContainText('יהי זכרו ברוך.');
});
