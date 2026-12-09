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
  await page.getByRole('navigation', { name: 'ניווט ניהול' }).getByRole('link', { name: 'הודעות' }).click();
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
