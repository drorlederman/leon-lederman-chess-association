import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit as qLimit,
  orderBy,
  query,
  where,
  type DocumentData,
} from 'firebase/firestore/lite';
import { db } from './firebase';
import { todayIso } from './dates';
import type { Activity, Announcement, BaseDoc, GalleryItem, Kind, Tribute } from './types';

function withId<T extends BaseDoc>(id: string, data: DocumentData): T {
  return { id, ...data } as T;
}

/** קריאה ציבורית של מסמך יחיד. מחזיר null אם לא קיים או לא פורסם. */
export async function getPublished<T extends BaseDoc>(kind: Kind, id: string): Promise<T | null> {
  try {
    const snap = await getDoc(doc(db, kind, id));
    if (!snap.exists()) return null;
    const data = withId<T>(snap.id, snap.data());
    return data.status === 'published' ? data : null;
  } catch (err) {
    // מסמך טיוטה מחזיר permission-denied למבקר — מבחינת הציבור הוא לא קיים
    if ((err as { code?: string }).code === 'permission-denied') return null;
    throw err;
  }
}

/** כל המסמכים שפורסמו באוסף. השאילתה חייבת לכלול status == 'published' כדי לעמוד בכללי האבטחה. */
export async function listPublished<T extends BaseDoc>(kind: Kind): Promise<T[]> {
  const snap = await getDocs(query(collection(db, kind), where('status', '==', 'published')));
  return snap.docs.map((d) => withId<T>(d.id, d.data()));
}

export async function listAnnouncements(max?: number): Promise<Announcement[]> {
  const parts = [where('status', '==', 'published'), orderBy('publishDate', 'desc')];
  const q = max
    ? query(collection(db, 'announcements'), ...parts, qLimit(max))
    : query(collection(db, 'announcements'), ...parts);
  const snap = await getDocs(q);
  return snap.docs.map((d) => withId<Announcement>(d.id, d.data()));
}

export interface ActivityGroups {
  upcoming: Activity[];
  ongoing: Activity[];
  past: Activity[];
}

/** חלוקת פעילויות: עתידיות (מהקרובה לרחוקה), ללא תאריך, וקודמות (מהחדשה לישנה). */
export function groupActivities(list: Activity[], today = todayIso()): ActivityGroups {
  const upcoming: Activity[] = [];
  const ongoing: Activity[] = [];
  const past: Activity[] = [];
  for (const a of list) {
    if (!a.startDate) ongoing.push(a);
    else if ((a.endDate || a.startDate) >= today) upcoming.push(a);
    else past.push(a);
  }
  const byFeatured = (x: Activity, y: Activity) => Number(!!y.featured) - Number(!!x.featured);
  upcoming.sort((x, y) => (x.startDate! < y.startDate! ? -1 : x.startDate! > y.startDate! ? 1 : 0));
  past.sort((x, y) => (x.startDate! > y.startDate! ? -1 : x.startDate! < y.startDate! ? 1 : 0));
  ongoing.sort((x, y) => byFeatured(x, y) || x.title.localeCompare(y.title, 'he'));
  return { upcoming, ongoing, past };
}

export function sortTributes(list: Tribute[]): Tribute[] {
  return [...list].sort((a, b) => {
    if (a.date && b.date) return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    if (a.date) return -1;
    if (b.date) return 1;
    return (a.title || '').localeCompare(b.title || '', 'he');
  });
}

export function sortGallery(list: GalleryItem[]): GalleryItem[] {
  return [...list].sort((a, b) => {
    const ao = typeof a.order === 'number' ? a.order : 1e9;
    const bo = typeof b.order === 'number' ? b.order : 1e9;
    if (ao !== bo) return ao - bo;
    return (b.date || '').localeCompare(a.date || '');
  });
}

/** שנת התמונה: מהתאריך המדויק אם יש, אחרת מהשדה year */
export function galleryYear(g: GalleryItem): number | null {
  if (g.date && /^\d{4}/.test(g.date)) return Number(g.date.slice(0, 4));
  return typeof g.year === 'number' && Number.isFinite(g.year) ? Math.trunc(g.year) : null;
}

export interface TimelineGroup {
  /** null = ללא תאריך */
  year: number | null;
  /** כל התמונות בשנה זו מתוארכות בקירוב */
  approx: boolean;
  items: GalleryItem[];
}

/** ציר זמן: קבוצות לפי שנה מהמוקדם למאוחר, ותמונות ללא שנה בסוף */
export function galleryTimeline(list: GalleryItem[]): TimelineGroup[] {
  const map = new Map<number | null, GalleryItem[]>();
  for (const g of list) {
    const y = galleryYear(g);
    map.set(y, [...(map.get(y) || []), g]);
  }
  const ord = (g: GalleryItem) => (typeof g.order === 'number' ? g.order : 1e9);
  return [...map.entries()]
    .sort(([a], [b]) => (a === null ? 1 : b === null ? -1 : a - b))
    .map(([year, items]) => ({
      year,
      approx: year !== null && items.every((g) => !g.date && g.approx),
      items: [...items].sort((a, b) => (a.date || '').localeCompare(b.date || '') || ord(a) - ord(b)),
    }));
}
