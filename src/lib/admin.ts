import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore/lite';
import { deleteObject, getBlob, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db } from './firebase';
import { storage } from './services';
import { todayIso } from './dates';
import type { BaseDoc, ImageRef, Kind, Status, Submission } from './types';

export function newDocId(kind: Kind): string {
  return doc(collection(db, kind)).id;
}

export async function adminGet<T extends BaseDoc>(kind: Kind, id: string): Promise<T | null> {
  const snap = await getDoc(doc(db, kind, id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as T) : null;
}

export async function adminList<T extends BaseDoc>(kind: Kind): Promise<T[]> {
  const snap = await getDocs(collection(db, kind));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
}

function isImageRef(v: unknown): v is ImageRef {
  return !!v && typeof v === 'object' && typeof (v as ImageRef).path === 'string' && !!(v as ImageRef).path;
}

function imageFields(data: Record<string, unknown>): string[] {
  return Object.keys(data).filter((k) => isImageRef(data[k]));
}

/** שמות הקבצים המשויכים למסמך — נשמרים בשדה files ונבדקים ב-storage.rules */
export function filesOf(data: Record<string, unknown>): string[] {
  return imageFields(data).map((k) => (data[k] as ImageRef).path.split('/').pop()!);
}

function randomName(original: string): string {
  const ext = (original.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const rand = crypto.getRandomValues(new Uint8Array(12));
  return `${Array.from(rand, (b) => b.toString(16).padStart(2, '0')).join('')}.${ext}`;
}

export async function uploadImage(kind: Kind, docId: string, file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) {
    throw new Error('ניתן להעלות קובצי תמונה בלבד (JPG, PNG, WebP, GIF, AVIF).');
  }
  if (file.size >= 15 * 1024 * 1024) throw new Error('הקובץ גדול מדי (מקסימום 15MB).');
  const path = `content/${kind}/${docId}/${randomName(file.name)}`;
  await uploadBytes(ref(storage, path), file, { contentType: file.type });
  return path;
}

/** כתובת לתצוגה בממשק הניהול (כולל טיוטות). */
export function adminImageUrl(path: string): Promise<string> {
  return getDownloadURL(ref(storage, path));
}

async function safeDelete(path: string) {
  try {
    await deleteObject(ref(storage, path));
  } catch (err) {
    if ((err as { code?: string }).code !== 'storage/object-not-found') throw err;
  }
}

type Data = Record<string, unknown>;

function clean(data: Data): Data {
  const out: Data = {};
  for (const [k, v] of Object.entries(data)) {
    if (k === 'id') continue;
    if (v === undefined) continue;
    out[k] = typeof v === 'string' ? v.trim() : v;
  }
  return out;
}

/**
 * שמירת מסמך בסטטוס נתון. קבצים שהוסרו מהמסמך נמחקים מ-Storage.
 */
export async function saveDoc(
  kind: Kind,
  id: string,
  data: Data,
  status: Status,
  previous: Data | null,
): Promise<Data> {
  const payload = clean(data);
  payload.status = status;
  payload.files = filesOf(payload);
  payload.updatedAt = serverTimestamp();
  if (!previous) payload.createdAt = serverTimestamp();
  if (status === 'published' && kind === 'announcements' && !payload.publishDate) {
    payload.publishDate = todayIso();
  }
  if (status === 'published' && !previous?.firstPublishedAt) {
    payload.firstPublishedAt = serverTimestamp();
  }

  await setDoc(doc(db, kind, id), payload, { merge: false });

  // ניקוי קבצים שאינם משויכים עוד
  if (previous) {
    const keep = new Set(imageFields(payload).map((k) => (payload[k] as ImageRef).path));
    const old = imageFields(previous).map((k) => (previous[k] as ImageRef).path);
    await Promise.all(old.filter((p) => !keep.has(p)).map(safeDelete));
  }
  return payload;
}

/**
 * ביטול פרסום:
 * 1. הסטטוס משתנה ל-draft — מאותו רגע כללי Storage חוסמים קריאה אנונימית לקבצים.
 * 2. כל קובץ מועתק לנתיב אקראי חדש והקובץ הישן נמחק, כך שגם קישורי הורדה
 *    עם token שאולי נחשפו בזמן הפרסום מפסיקים לעבוד.
 */
export async function unpublishDoc(kind: Kind, id: string): Promise<void> {
  const ref_ = doc(db, kind, id);
  await updateDoc(ref_, { status: 'draft', updatedAt: serverTimestamp() });
  await rotateFiles(kind, id);
}

export async function rotateFiles(kind: Kind, id: string): Promise<void> {
  const current = await adminGet<BaseDoc>(kind, id);
  if (!current) return;
  const data = current as Data;
  const fields = imageFields(data);
  if (!fields.length) return;

  const updates: Data = {};
  const toDelete: string[] = [];
  for (const field of fields) {
    const img = data[field] as ImageRef;
    const oldRef = ref(storage, img.path);
    const blob = await getBlob(oldRef);
    const newPath = `content/${kind}/${id}/${randomName(img.path)}`;
    await uploadBytes(ref(storage, newPath), blob, { contentType: blob.type || undefined });
    updates[field] = { ...img, path: newPath };
    toDelete.push(img.path);
  }
  const merged = { ...data, ...updates };
  await updateDoc(doc(db, kind, id), { ...updates, files: filesOf(merged) });
  await Promise.all(toDelete.map(safeDelete));
}

export async function deleteContent(kind: Kind, id: string): Promise<void> {
  const current = await adminGet<BaseDoc>(kind, id);
  await deleteDoc(doc(db, kind, id));
  if (current) {
    const data = current as Data;
    await Promise.all(imageFields(data).map((k) => safeDelete((data[k] as ImageRef).path)));
  }
}

// ---- הודעות מהציבור ----

export async function listSubmissions(): Promise<Submission[]> {
  const snap = await getDocs(collection(db, 'submissions'));
  const ms = (s: Submission) => s.createdAt?.toDate().getTime() ?? 0;
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Submission).sort((a, b) => ms(b) - ms(a));
}

export async function deleteSubmission(id: string): Promise<void> {
  await deleteDoc(doc(db, 'submissions', id));
}

/**
 * אישור הודעה: יוצר הספד/מכתב/תגובה ומוחק את ההודעה המקורית (כולל פרטי הקשר).
 * publish=false יוצר טיוטה לעריכה. מחזיר את המסמך שנוצר.
 */
export async function approveSubmission(s: Submission, publish: boolean): Promise<{ kind: Kind; id: string }> {
  const status: Status = publish ? 'published' : 'draft';
  if (s.type === 'comment') {
    const id = newDocId('comments');
    const data: Record<string, unknown> = { target: s.target, name: s.name, body: s.body };
    if (s.relation) data.relation = s.relation;
    if (s.targetTitle) data.targetTitle = s.targetTitle;
    await saveDoc('comments', id, data, status, null);
    await deleteSubmission(s.id);
    return { kind: 'comments', id };
  }
  const kind: Kind = s.type === 'eulogy' ? 'eulogies' : 'letters';
  const id = newDocId(kind);
  const author = s.relation ? `${s.name}, ${s.relation}` : s.name;
  const title = s.title?.trim() || (s.type === 'eulogy' ? `הספד מאת ${s.name}` : `זיכרון מאת ${s.name}`);
  const date = s.createdAt ? s.createdAt.toDate().toISOString().slice(0, 10) : todayIso();
  await saveDoc(kind, id, { title, author, date, body: s.body, image: null }, status, null);
  await deleteSubmission(s.id);
  return { kind, id };
}
