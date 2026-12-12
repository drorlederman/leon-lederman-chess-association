import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc, } from 'firebase/firestore/lite';
import { deleteObject, getBlob, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db } from './firebase';
import { storage } from './services';
import { todayIso } from './dates';
export function newDocId(kind) {
    return doc(collection(db, kind)).id;
}
export async function adminGet(kind, id) {
    const snap = await getDoc(doc(db, kind, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}
export async function adminList(kind) {
    const snap = await getDocs(collection(db, kind));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
function isImageRef(v) {
    return !!v && typeof v === 'object' && typeof v.path === 'string' && !!v.path;
}
function imageFields(data) {
    return Object.keys(data).filter((k) => isImageRef(data[k]));
}
/** שמות הקבצים המשויכים למסמך — נשמרים בשדה files ונבדקים ב-storage.rules */
export function filesOf(data) {
    return imageFields(data).map((k) => data[k].path.split('/').pop());
}
function randomName(original) {
    const ext = (original.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const rand = crypto.getRandomValues(new Uint8Array(12));
    return `${Array.from(rand, (b) => b.toString(16).padStart(2, '0')).join('')}.${ext}`;
}
export async function uploadImage(kind, docId, file) {
    if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) {
        throw new Error('ניתן להעלות קובצי תמונה בלבד (JPG, PNG, WebP, GIF, AVIF).');
    }
    if (file.size >= 15 * 1024 * 1024)
        throw new Error('הקובץ גדול מדי (מקסימום 15MB).');
    const path = `content/${kind}/${docId}/${randomName(file.name)}`;
    await uploadBytes(ref(storage, path), file, { contentType: file.type });
    return path;
}
/** כתובת לתצוגה בממשק הניהול (כולל טיוטות). */
export function adminImageUrl(path) {
    return getDownloadURL(ref(storage, path));
}
async function safeDelete(path) {
    try {
        await deleteObject(ref(storage, path));
    }
    catch (err) {
        if (err.code !== 'storage/object-not-found')
            throw err;
    }
}
function clean(data) {
    const out = {};
    for (const [k, v] of Object.entries(data)) {
        if (k === 'id')
            continue;
        if (v === undefined)
            continue;
        out[k] = typeof v === 'string' ? v.trim() : v;
    }
    return out;
}
/**
 * שמירת מסמך בסטטוס נתון. קבצים שהוסרו מהמסמך נמחקים מ-Storage.
 */
export async function saveDoc(kind, id, data, status, previous) {
    const payload = clean(data);
    payload.status = status;
    payload.files = filesOf(payload);
    payload.updatedAt = serverTimestamp();
    if (!previous)
        payload.createdAt = serverTimestamp();
    if (status === 'published' && kind === 'announcements' && !payload.publishDate) {
        payload.publishDate = todayIso();
    }
    if (status === 'published' && !previous?.firstPublishedAt) {
        payload.firstPublishedAt = serverTimestamp();
    }
    await setDoc(doc(db, kind, id), payload, { merge: false });
    // ניקוי קבצים שאינם משויכים עוד
    if (previous) {
        const keep = new Set(imageFields(payload).map((k) => payload[k].path));
        const old = imageFields(previous).map((k) => previous[k].path);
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
export async function unpublishDoc(kind, id) {
    const ref_ = doc(db, kind, id);
    await updateDoc(ref_, { status: 'draft', updatedAt: serverTimestamp() });
    await rotateFiles(kind, id);
}
export async function rotateFiles(kind, id) {
    const current = await adminGet(kind, id);
    if (!current)
        return;
    const data = current;
    const fields = imageFields(data);
    if (!fields.length)
        return;
    const updates = {};
    const toDelete = [];
    for (const field of fields) {
        const img = data[field];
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
export async function deleteContent(kind, id) {
    const current = await adminGet(kind, id);
    await deleteDoc(doc(db, kind, id));
    if (current) {
        const data = current;
        await Promise.all(imageFields(data).map((k) => safeDelete(data[k].path)));
    }
}
