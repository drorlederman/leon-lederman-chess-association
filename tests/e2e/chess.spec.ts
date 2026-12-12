import { expect, test } from '@playwright/test';
import { resetEmulators } from './helpers';

test.beforeAll(async () => {
  await resetEmulators();
});

test('דף הבית מציג פתיחה אקראית עם לוח, ניווט במסעים והסברים', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'פתיחה בשחמט' });
  await expect(section).toBeVisible();
  const name = section.getByRole('heading', { level: 3 });
  const first = await name.textContent();
  await expect(section.locator('.viewer-board')).toBeVisible();

  // ניווט: מסע הבא מציג הסבר
  await section.getByRole('button', { name: /מסע הבא/ }).click();
  await expect(section.locator('.viewer-note')).not.toContainText('לחצו על');
  await expect(section.locator('.move-btn[aria-current="step"]')).toHaveCount(1);
  // חיצי מקלדת (← קדימה בממשק עברי)
  await section.getByRole('button', { name: /מסע הבא/ }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(section.locator('.move-btn[aria-current="step"]')).toHaveText(/.+/);

  // פתיחה אחרת
  await section.getByRole('button', { name: 'פתיחה אחרת' }).click();
  await expect(name).not.toHaveText(first!);
});

test('בכל כניסה פתיחה אקראית', async ({ page }) => {
  const seen = new Set<string>();
  for (let i = 0; i < 6; i++) {
    await page.goto('/');
    seen.add((await page.getByRole('region', { name: 'פתיחה בשחמט' }).getByRole('heading', { level: 3 }).textContent()) || '');
  }
  expect(seen.size).toBeGreaterThan(1);
});

test('עמוד הפתיחות ועמוד פתיחה בקישור ישיר', async ({ page }) => {
  await page.goto('/openings');
  await expect(page.getByRole('heading', { level: 1, name: 'פתיחות בשחמט' })).toBeVisible();
  await expect(page.locator('.opening-card')).toHaveCount(16);

  await page.goto('/openings/sicilian-najdorf');
  await expect(page.getByRole('heading', { level: 1, name: /ניידורף/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'רעיונות ללבן' })).toBeVisible();
  await page.getByRole('button', { name: 'לעמדה האחרונה' }).click();
  await expect(page.locator('.viewer-note')).toContainText('a6');
  await expect(page).toHaveTitle(/ניידורף/);
});

test('המשחקים של לאון: אזור בעמוד הזיכרון ועמוד משחק', async ({ page }) => {
  await page.goto('/memorial');
  const sec = page.getByRole('region', { name: 'המשחקים של לאון' });
  await expect(sec.getByRole('link', { name: /משחק לדוגמה/ })).toBeVisible();
  await sec.getByRole('link', { name: 'לכל המשחקים' }).click();
  await expect(page).toHaveURL(/\/memorial\/games$/);
  await page.getByRole('link', { name: /משחק לדוגמה/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: /משחק לדוגמה/ })).toBeVisible();
  await page.getByRole('button', { name: /מסע הבא/ }).click();
  await expect(page.locator('.viewer-note')).toContainText('הערת הדגמה');
  await page.getByRole('button', { name: 'לעמדה האחרונה' }).click();
  await expect(page.locator('.viewer-move')).toContainText('Qxf7#');
});

test('צילומי מסך — פתיחות ומשחקים', async ({ page }, info) => {
  for (const [name, path] of [
    ['opening-london', '/openings/london-system'],
    ['openings', '/openings'],
    ['game', '/memorial/games/demo-game'],
  ] as const) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `test-results/screens/${info.project.name}-${name}.png`, fullPage: true });
  }
});
