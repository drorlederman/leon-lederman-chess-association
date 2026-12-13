#!/usr/bin/env node
/**
 * נתוני הדגמה לאמולטור בלבד — לבדיקת התצוגה והזרימות.
 * כל הטקסטים מסומנים במפורש כ"תוכן הדגמה" ואינם מידע אמיתי על העמותה או על לאון.
 * הסקריפט מסרב לרוץ אם האמולטור אינו מוגדר.
 */
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { deflateSync } from 'node:zlib';

if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_STORAGE_EMULATOR_HOST) {
  console.error('הסקריפט מיועד לאמולטור בלבד. הגדירו FIRESTORE_EMULATOR_HOST ו-FIREBASE_STORAGE_EMULATOR_HOST.');
  process.exit(1);
}

const projectId = process.env.GCLOUD_PROJECT || 'demo-leon-lederman';
const bucketName = `${projectId}.appspot.com`;
initializeApp({ projectId, storageBucket: bucketName });
const db = getFirestore();
const bucket = getStorage().bucket();

// PNG קטן בצבע אחיד (ללא תלות בספריות)
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
export function checkerPng(w, h, [r1, g1, b1], [r2, g2, b2], cell = 40) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const dark = (Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0;
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = dark ? r1 : r2;
      raw[o + 1] = dark ? g1 : g2;
      raw[o + 2] = dark ? b1 : b2;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

async function put(kind, id, data, image) {
  const doc = { ...data, createdAt: new Date(), updatedAt: new Date() };
  if (image) {
    const name = `demo-${id}.png`;
    const path = `content/${kind}/${id}/${name}`;
    await bucket.file(path).save(checkerPng(640, 400, [43, 42, 40], [239, 231, 214]), { contentType: 'image/png' });
    doc.image = { path, alt: 'תמונת הדגמה: דוגמת לוח שחמט', caption: 'תמונת הדגמה' };
    doc.files = [name];
  } else {
    doc.files = [];
  }
  await db.collection(kind).doc(id).set(doc);
}

const today = new Date();
const iso = (days) => new Date(today.getTime() + days * 864e5).toISOString().slice(0, 10);
const D = '[תוכן הדגמה]';

await put('pages', 'home', { status: 'published', intro: `${D} משפט על מטרת העמותה יופיע כאן.`, memorialTeaser: `${D} טקסט קצר לפינת הזיכרון.` });
await put('pages', 'memorial', { status: 'published', lifeStory: `${D} כאן יופיע סיפור החיים.\n\nפסקה שנייה לבדיקת עיצוב.` }, true);
await put('pages', 'about', { status: 'published', body: `${D} תיאור מטרות העמותה.`, contactEmail: 'info@example.org' });
await put('activities', 'demo-upcoming', { status: 'published', title: `${D} פעילות עתידית`, summary: 'תקציר הדגמה', body: 'תיאור הדגמה. פרטים: https://example.org', startDate: iso(14), time: '17:00–19:00', location: 'מקום הדגמה', linkUrl: 'https://example.org', featured: true }, true);
await put('activities', 'demo-past', { status: 'published', title: `${D} פעילות קודמת`, summary: 'תקציר הדגמה', startDate: iso(-30) });
await put('activities', 'demo-ongoing', { status: 'published', title: `${D} פעילות שוטפת`, summary: 'פעילות ללא תאריך' });
await put('activities', 'demo-draft', { status: 'draft', title: `${D} טיוטה — לא אמורה להופיע`, startDate: iso(7) }, true);
await put('announcements', 'demo-news', { status: 'published', title: `${D} הודעה`, summary: 'תקציר הודעה', body: 'גוף ההודעה. ליצירת קשר: info@example.org', publishDate: iso(-2) });
await put('eulogies', 'demo-eulogy', { status: 'published', title: `${D} הספד`, author: 'שם כותב לדוגמה', date: iso(-400), body: 'טקסט הדגמה.\n\nפסקה שנייה.' });
await put('letters', 'demo-letter', { status: 'published', title: `${D} מכתב`, body: 'טקסט הדגמה של מכתב.' });
await put('gallery', 'demo-photo', { status: 'published', caption: `${D} כיתוב לתמונה`, year: 2024, order: 1 }, true);
await put('gallery', 'demo-photo-old', { status: 'published', caption: `${D} תמונה ישנה`, year: 1976, approx: true }, true);
await put('gallery', 'demo-photo-undated', { status: 'published', caption: `${D} תמונה ללא תאריך` }, true);
await put('gallery', 'demo-photo-draft', { status: 'draft', caption: `${D} תמונת טיוטה` }, true);

await db.collection('games').doc('demo-game').set({
  status: 'published',
  title: '[תוכן הדגמה] משחק לדוגמה',
  white: 'Player A',
  black: 'Player B',
  result: '1-0',
  event: 'תחרות הדגמה',
  date: '1976',
  featured: true,
  orientation: 'white',
  pgn: '[Event "Demo"]\n[White "Player A"]\n[Black "Player B"]\n[Result "1-0"]\n\n1. e4 {הערת הדגמה למסע הראשון} e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0',
  files: [],
});

const { execFileSync } = await import('node:child_process');
execFileSync(process.execPath, [new URL('./import-openings.mjs', import.meta.url).pathname], { stdio: 'inherit', env: process.env });

console.log('נתוני הדגמה נטענו לאמולטור.');
