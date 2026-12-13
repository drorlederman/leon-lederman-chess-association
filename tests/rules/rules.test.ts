import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { getBytes, ref, uploadBytes } from 'firebase/storage';

const PROJECT = 'demo-leon-lederman';
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
    storage: { rules: readFileSync('storage.rules', 'utf8'), host: '127.0.0.1', port: 9199 },
  });
});

afterAll(async () => {
  await env?.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'activities', 'pub'), { status: 'published', title: 'פורסם', files: ['a.png'] });
    await setDoc(doc(db, 'activities', 'draft'), { status: 'draft', title: 'טיוטה', files: ['b.png'] });
    const st = ctx.storage();
    await uploadBytes(ref(st, 'content/activities/pub/a.png'), PNG, { contentType: 'image/png' });
    await uploadBytes(ref(st, 'content/activities/pub/orphan.png'), PNG, { contentType: 'image/png' });
    await uploadBytes(ref(st, 'content/activities/draft/b.png'), PNG, { contentType: 'image/png' });
  });
});

const anon = () => env.unauthenticatedContext();
const admin = () => env.authenticatedContext('admin-uid', { admin: true, email: 'someone@example.com' });
// אותה כתובת כמו המנהל הראשוני, אך ללא custom claim — חייב להיחסם
const sameEmailNoClaim = () =>
  env.authenticatedContext('impostor', { email: 'dror.lederman@gmail.com', email_verified: true });

describe('Firestore — קריאה ציבורית', () => {
  it('מבקר קורא מסמך שפורסם', async () => {
    await assertSucceeds(getDoc(doc(anon().firestore(), 'activities', 'pub')));
  });
  it('מבקר מקבל "לא קיים" למסמך שלא נוצר', async () => {
    await assertSucceeds(getDoc(doc(anon().firestore(), 'pages', 'home')));
  });
  it('מבקר אינו קורא טיוטה', async () => {
    await assertFails(getDoc(doc(anon().firestore(), 'activities', 'draft')));
  });
  it('שאילתה ציבורית מסוננת לפי status מצליחה', async () => {
    const db = anon().firestore();
    await assertSucceeds(getDocs(query(collection(db, 'activities'), where('status', '==', 'published'))));
  });
  it('שאילתה ללא סינון נכשלת (הייתה חושפת טיוטות)', async () => {
    await assertFails(getDocs(collection(anon().firestore(), 'activities')));
  });
  it('אוסף שאינו מוגדר חסום', async () => {
    await assertFails(getDoc(doc(admin().firestore(), 'secrets', 'x')));
  });
});

describe('Firestore — פתיחות ומשחקים', () => {
  it('מבקר קורא פתיחה ומשחק שפורסמו, אך לא טיוטה', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'openings', 'o1'), { status: 'published', title: 'x', moves: '1. e4' });
      await setDoc(doc(ctx.firestore(), 'games', 'g1'), { status: 'draft', title: 'x', pgn: '1. e4' });
    });
    await assertSucceeds(getDoc(doc(anon().firestore(), 'openings', 'o1')));
    await assertFails(getDoc(doc(anon().firestore(), 'games', 'g1')));
  });
  it('רק מנהל כותב פתיחות ומשחקים', async () => {
    await assertFails(setDoc(doc(sameEmailNoClaim().firestore(), 'openings', 'o2'), { status: 'published', title: 'x' }));
    await assertSucceeds(setDoc(doc(admin().firestore(), 'openings', 'o2'), { status: 'published', title: 'x', moveNotes: ['a'] }));
    await assertSucceeds(setDoc(doc(admin().firestore(), 'games', 'g2'), { status: 'draft', title: 'x', pgn: '1. e4 e5' }));
    await assertFails(setDoc(doc(admin().firestore(), 'games', 'g3'), { status: 'draft', title: 'x', pgn: 5 }));
  });
});

describe('Firestore — כתיבה', () => {
  it('מבקר אינו כותב', async () => {
    await assertFails(setDoc(doc(anon().firestore(), 'activities', 'x'), { status: 'draft', title: 'x' }));
  });
  it('משתמש מחובר ללא הרשאה אינו כותב ואינו קורא טיוטה, גם עם כתובת המנהל', async () => {
    const db = sameEmailNoClaim().firestore();
    await assertFails(setDoc(doc(db, 'activities', 'x'), { status: 'draft', title: 'x' }));
    await assertFails(updateDoc(doc(db, 'activities', 'pub'), { title: 'שונה' }));
    await assertFails(deleteDoc(doc(db, 'activities', 'pub')));
    await assertFails(getDoc(doc(db, 'activities', 'draft')));
  });
  it('מנהל שומר טיוטה, קורא אותה ומפרסם', async () => {
    const db = admin().firestore();
    await assertSucceeds(setDoc(doc(db, 'announcements', 'n1'), { status: 'draft', title: 'חדש', files: [] }));
    await assertSucceeds(getDoc(doc(db, 'announcements', 'n1')));
    await assertFails(getDoc(doc(anon().firestore(), 'announcements', 'n1')));
    await assertSucceeds(updateDoc(doc(db, 'announcements', 'n1'), { status: 'published' }));
    await assertSucceeds(getDoc(doc(anon().firestore(), 'announcements', 'n1')));
  });
  it('מנהל אינו שומר סטטוס לא חוקי או עמוד לא מוכר', async () => {
    const db = admin().firestore();
    await assertFails(setDoc(doc(db, 'activities', 'y'), { status: 'public', title: 'x' }));
    await assertFails(setDoc(doc(db, 'pages', 'random'), { status: 'draft' }));
    await assertSucceeds(setDoc(doc(db, 'pages', 'about'), { status: 'draft' }));
  });
});

describe('Storage — קבצים', () => {
  it('מבקר טוען קובץ של תוכן שפורסם', async () => {
    await assertSucceeds(getBytes(ref(anon().storage(), 'content/activities/pub/a.png')));
  });
  it('מבקר אינו טוען קובץ של טיוטה', async () => {
    await assertFails(getBytes(ref(anon().storage(), 'content/activities/draft/b.png')));
  });
  it('מבקר אינו טוען קובץ שאינו משויך למסמך, גם בתיקייה של תוכן שפורסם', async () => {
    await assertFails(getBytes(ref(anon().storage(), 'content/activities/pub/orphan.png')));
  });
  it('ביטול פרסום חוסם מיד גישה ציבורית לקבצים', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await updateDoc(doc(ctx.firestore(), 'activities', 'pub'), { status: 'draft' });
    });
    await assertFails(getBytes(ref(anon().storage(), 'content/activities/pub/a.png')));
  });
  it('משתמש ללא הרשאה אינו מעלה ואינו קורא קובצי טיוטה', async () => {
    const st = sameEmailNoClaim().storage();
    await assertFails(uploadBytes(ref(st, 'content/activities/draft/c.png'), PNG, { contentType: 'image/png' }));
    await assertFails(getBytes(ref(st, 'content/activities/draft/b.png')));
    await assertFails(uploadBytes(ref(anon().storage(), 'content/activities/draft/c.png'), PNG, { contentType: 'image/png' }));
  });
  it('מנהל מעלה תמונה וקורא קובצי טיוטה; קבצים שאינם תמונה נחסמים', async () => {
    const st = admin().storage();
    await assertSucceeds(uploadBytes(ref(st, 'content/activities/draft/c.png'), PNG, { contentType: 'image/png' }));
    await assertSucceeds(getBytes(ref(st, 'content/activities/draft/b.png')));
    await assertFails(
      uploadBytes(ref(st, 'content/activities/draft/x.html'), new TextEncoder().encode('<b>x</b>'), { contentType: 'text/html' }),
    );
    await assertFails(uploadBytes(ref(st, 'other/x.png'), PNG, { contentType: 'image/png' }));
  });
});

describe('Firestore — הודעות מהציבור', () => {
  const base = () => ({ type: 'eulogy', name: 'ישראל ישראלי', body: 'דברים לזכרו', consent: true, status: 'pending', createdAt: serverTimestamp() });
  beforeEach(async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'eulogies', 'pub'), { status: 'published', title: 'הספד', files: [] });
      await setDoc(doc(db, 'eulogies', 'draft'), { status: 'draft', title: 'טיוטה', files: [] });
    });
  });
  it('מבקר שולח הספד תקין', async () => {
    await assertSucceeds(addDoc(collection(anon().firestore(), 'submissions'), { ...base(), email: 'a@b.co', relation: 'תלמיד' }));
  });
  it('מבקר אינו יכול לשלוח הודעה שכבר "מאושרת" או בלי הסכמה', async () => {
    await assertFails(addDoc(collection(anon().firestore(), 'submissions'), { ...base(), status: 'published' }));
    await assertFails(addDoc(collection(anon().firestore(), 'submissions'), { ...base(), consent: false }));
  });
  it('שדות לא מוכרים, טקסט ארוך מדי או דוא"ל שגוי נחסמים', async () => {
    const db = anon().firestore();
    await assertFails(addDoc(collection(db, 'submissions'), { ...base(), admin: true }));
    await assertFails(addDoc(collection(db, 'submissions'), { ...base(), body: 'x'.repeat(10001) }));
    await assertFails(addDoc(collection(db, 'submissions'), { ...base(), email: 'not-an-email' }));
  });
  it('תגובה מותרת רק להספד שפורסם', async () => {
    const db = anon().firestore();
    await assertSucceeds(addDoc(collection(db, 'submissions'), { ...base(), type: 'comment', target: 'eulogies/pub' }));
    await assertFails(addDoc(collection(db, 'submissions'), { ...base(), type: 'comment', target: 'eulogies/draft' }));
    await assertFails(addDoc(collection(db, 'submissions'), { ...base(), type: 'comment', target: 'pages/home' }));
  });
  it('מבקר אינו קורא, משנה או מוחק הודעות (כולל דוא"ל); מנהל כן', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'submissions', 's1'), { ...base(), createdAt: new Date(), email: 'a@b.co' });
    });
    await assertFails(getDoc(doc(anon().firestore(), 'submissions', 's1')));
    await assertFails(getDocs(collection(anon().firestore(), 'submissions')));
    await assertFails(getDoc(doc(sameEmailNoClaim().firestore(), 'submissions', 's1')));
    await assertFails(deleteDoc(doc(anon().firestore(), 'submissions', 's1')));
    await assertSucceeds(getDocs(collection(admin().firestore(), 'submissions')));
    await assertSucceeds(deleteDoc(doc(admin().firestore(), 'submissions', 's1')));
  });
  it('מבקר אינו כותב תגובה ישירות לאוסף התגובות', async () => {
    await assertFails(setDoc(doc(anon().firestore(), 'comments', 'c1'), { status: 'published', target: 'eulogies/pub', name: 'x', body: 'y', files: [] }));
  });
});
