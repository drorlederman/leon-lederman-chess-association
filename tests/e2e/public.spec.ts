import { expect, test } from '@playwright/test';
import { fileUrl, resetEmulators } from './helpers';

test.beforeAll(async () => {
  await resetEmulators();
});

test('דף הבית מציג פעילות, הודעות ופינת זיכרון — ללא טיוטות', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.getByRole('heading', { level: 1, name: 'עמותת לאון לדרמן לקידום השחמט' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'לפעילויות השחמט שלנו' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '[תוכן הדגמה] פעילות עתידית' })).toBeVisible();
  await expect(page.getByRole('link', { name: '[תוכן הדגמה] הודעה' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'לעמוד הזיכרון המלא' })).toBeVisible();
  await expect(page.getByText('טיוטה — לא אמורה להופיע')).toHaveCount(0);
  await expect(page).toHaveTitle('עמותת לאון לדרמן לקידום השחמט');
});

test('התפריט הראשי כולל קישור לאזור הזיכרון', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    const toggle = page.getByRole('button', { name: /תפריט/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#main-nav')).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }
  const nav = page.getByRole('navigation', { name: 'ניווט ראשי' });
  await nav.getByRole('link', { name: 'לזכרו של לאון' }).click();
  await expect(page).toHaveURL(/\/memorial$/);
  await expect(page.getByRole('heading', { level: 1, name: 'לזכרו של לאון לדרמן' })).toBeVisible();
});

test('פעילויות מחולקות לעתידיות, שוטפות וקודמות', async ({ page }) => {
  await page.goto('/activities');
  const headings = page.getByRole('heading', { level: 2 });
  await expect(headings).toHaveText(['פעילויות קרובות', 'פעילויות שוטפות', 'פעילויות קודמות']);
  await expect(page.locator('#upcoming').locator('..')).toContainText('פעילות עתידית');
  await expect(page.getByText('טיוטה — לא אמורה להופיע')).toHaveCount(0);
});

test('פתיחה ישירה של קישורים לעמודי תוכן', async ({ page }) => {
  await page.goto('/memorial/eulogies/demo-eulogy');
  await expect(page.getByRole('heading', { level: 1, name: '[תוכן הדגמה] הספד' })).toBeVisible();
  await expect(page.getByText('שם כותב לדוגמה')).toBeVisible();
  await expect(page).toHaveTitle(/הספד/);
  await expect(page.getByRole('button', { name: 'שיתוף קישור' })).toBeVisible();

  await page.goto('/memorial/letters/demo-letter');
  await expect(page.getByRole('heading', { level: 1, name: '[תוכן הדגמה] מכתב' })).toBeVisible();

  await page.goto('/activities/demo-upcoming');
  await expect(page.getByRole('heading', { level: 1, name: '[תוכן הדגמה] פעילות עתידית' })).toBeVisible();
  await expect(page.getByRole('link', { name: /להרשמה ולפרטים/ })).toHaveAttribute('href', 'https://example.org');
  const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
  expect(ogTitle).toBe('[תוכן הדגמה] פעילות עתידית');

  await page.goto('/announcements/demo-news');
  await expect(page.getByRole('link', { name: 'info@example.org' })).toHaveAttribute('href', 'mailto:info@example.org');

  // טיוטה ונתיב שגוי — "העמוד לא נמצא"
  await page.goto('/activities/demo-draft');
  await expect(page.getByRole('heading', { name: 'העמוד לא נמצא' })).toBeVisible();
  await page.goto('/no/such/page');
  await expect(page.getByRole('heading', { name: 'העמוד לא נמצא' })).toBeVisible();
});

test('תמונות: פורסם נטען, טיוטה חסומה בגישה ישירה', async ({ page, request }) => {
  expect((await request.get(fileUrl('content/activities/demo-upcoming/demo-demo-upcoming.png'))).status()).toBe(200);
  expect((await request.get(fileUrl('content/activities/demo-draft/demo-demo-draft.png'))).status()).toBe(403);
  expect((await request.get(fileUrl('content/gallery/demo-photo-draft/demo-demo-photo-draft.png'))).status()).toBe(403);

  await page.goto('/memorial');
  const gallery = page.locator('#gallery');
  await expect(gallery.getByRole('img')).toHaveCount(3);
  await expect(gallery.getByRole('img').first()).toHaveAttribute('alt', 'תמונת הדגמה: דוגמת לוח שחמט');
  await expect(page.getByText('תמונת טיוטה')).toHaveCount(0);
});

test('אין גלילה אופקית ויש סימון מיקוד ודילוג לתוכן', async ({ page }) => {
  for (const path of ['/', '/activities', '/memorial', '/about', '/announcements/demo-news']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `גלילה אופקית ב-${path}`).toBeLessThanOrEqual(0);
    expect(await page.locator('h1').count(), `h1 יחיד ב-${path}`).toBe(1);
  }
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'דלג לתוכן הראשי' });
  await expect(skip).toBeFocused();
  const outline = await skip.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});

test('צילומי מסך', async ({ page }, info) => {
  for (const [name, path] of [
    ['home', '/'],
    ['activities', '/activities'],
    ['memorial', '/memorial'],
    ['eulogy', '/memorial/eulogies/demo-eulogy'],
  ] as const) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `test-results/screens/${info.project.name}-${name}.png`, fullPage: true });
  }
});

test('גלריה: ציר זמן לפי שנים, מהמוקדם למאוחר, ללא תאריך בסוף', async ({ page }) => {
  await page.goto('/memorial');
  const gallery = page.locator('#gallery');
  await expect(gallery.locator('.timeline-year')).toHaveText([/בערך 1976/, /^2024/, /ללא תאריך/]);
  await expect(gallery.locator('#year-1976 figcaption')).toContainText('תמונה ישנה');
  await gallery.getByRole('navigation', { name: 'מעבר לשנה בגלריה' }).getByRole('link', { name: '2024' }).click();
  await expect(page).toHaveURL(/#year-2024$/);
});
