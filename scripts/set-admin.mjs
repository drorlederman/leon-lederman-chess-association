#!/usr/bin/env node
/**
 * הענקת (או הסרת) הרשאת ניהול באמצעות Firebase custom claim.
 *
 * שימוש:
 *   node scripts/set-admin.mjs <email> [--revoke] [--project <projectId>]
 *
 * מול פרויקט אמיתי: הגדירו GOOGLE_APPLICATION_CREDENTIALS לנתיב קובץ מפתח של חשבון שירות
 *   שנשמר מחוץ למאגר (או השתמשו ב-gcloud auth application-default login).
 * מול האמולטור: הגדירו FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 (אין צורך בפרטי גישה).
 *
 * ההרשאה ניתנת רק לחשבון שכבר התחבר לאתר עם Google, וכתובת הדוא"ל שלו אומתה על ידי Google.
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const revoke = args.includes('--revoke');
const pIdx = args.indexOf('--project');
const projectFlag = pIdx >= 0 ? args[pIdx + 1] : undefined;
const email = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--project');

if (!email) {
  console.error('שימוש: node scripts/set-admin.mjs <email> [--revoke] [--project <projectId>]');
  process.exit(1);
}

function defaultProject() {
  try {
    return JSON.parse(readFileSync(new URL('../.firebaserc', import.meta.url), 'utf8')).projects.default;
  } catch {
    return undefined;
  }
}

const emulator = !!process.env.FIREBASE_AUTH_EMULATOR_HOST;
const projectId = projectFlag || process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID || defaultProject();

if (!emulator && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.warn('הערה: GOOGLE_APPLICATION_CREDENTIALS לא מוגדר — ננסה Application Default Credentials.');
}
if (!emulator && projectId?.startsWith('demo-')) {
  console.error(`הפרויקט "${projectId}" הוא פרויקט דמו לאמולטור בלבד. ציינו --project <projectId> או עדכנו את .firebaserc.`);
  process.exit(1);
}

initializeApp(emulator ? { projectId } : { credential: applicationDefault(), projectId });
const auth = getAuth();

let user;
try {
  user = await auth.getUserByEmail(email);
} catch (err) {
  if (err.code === 'auth/user-not-found') {
    console.error(
      `לא נמצא משתמש עם הכתובת ${email}.\n` +
        'יש להתחבר תחילה לממשק הניהול (/admin) עם חשבון Google זה, ולאחר מכן להריץ שוב את הסקריפט.',
    );
    process.exit(2);
  }
  throw err;
}

if (!revoke) {
  const viaGoogle = user.providerData.some((p) => p.providerId === 'google.com');
  if (!viaGoogle) {
    console.error('החשבון לא התחבר באמצעות Google. ההרשאה ניתנת רק לחשבון Google מאומת.');
    process.exit(3);
  }
  if (!user.emailVerified) {
    console.error('כתובת הדוא"ל של החשבון אינה מאומתת. לא תוענק הרשאה.');
    process.exit(3);
  }
  if (user.disabled) {
    console.error('החשבון מושבת.');
    process.exit(3);
  }
}

const claims = { ...(user.customClaims || {}) };
if (revoke) delete claims.admin;
else claims.admin = true;

await auth.setCustomUserClaims(user.uid, claims);
if (revoke) await auth.revokeRefreshTokens(user.uid);

console.log(
  `${revoke ? 'הוסרה' : 'הוענקה'} הרשאת ניהול לחשבון ${email} (uid: ${user.uid}) בפרויקט ${projectId}${emulator ? ' [אמולטור]' : ''}.`,
);
if (!revoke) console.log('בממשק הניהול לחצו "בדיקה חוזרת" או התחברו מחדש כדי שההרשאה תיכנס לתוקף.');
