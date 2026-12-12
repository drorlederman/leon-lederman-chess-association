import { collection, doc, getDoc, getDocs, limit as qLimit, orderBy, query, where, } from 'firebase/firestore/lite';
import { db } from './firebase';
import { todayIso } from './dates';
function withId(id, data) {
    return { id, ...data };
}
/** קריאה ציבורית של מסמך יחיד. מחזיר null אם לא קיים או לא פורסם. */
export async function getPublished(kind, id) {
    try {
        const snap = await getDoc(doc(db, kind, id));
        if (!snap.exists())
            return null;
        const data = withId(snap.id, snap.data());
        return data.status === 'published' ? data : null;
    }
    catch (err) {
        // מסמך טיוטה מחזיר permission-denied למבקר — מבחינת הציבור הוא לא קיים
        if (err.code === 'permission-denied')
            return null;
        throw err;
    }
}
/** כל המסמכים שפורסמו באוסף. השאילתה חייבת לכלול status == 'published' כדי לעמוד בכללי האבטחה. */
export async function listPublished(kind) {
    const snap = await getDocs(query(collection(db, kind), where('status', '==', 'published')));
    return snap.docs.map((d) => withId(d.id, d.data()));
}
export async function listAnnouncements(max) {
    const parts = [where('status', '==', 'published'), orderBy('publishDate', 'desc')];
    const q = max
        ? query(collection(db, 'announcements'), ...parts, qLimit(max))
        : query(collection(db, 'announcements'), ...parts);
    const snap = await getDocs(q);
    return snap.docs.map((d) => withId(d.id, d.data()));
}
/** חלוקת פעילויות: עתידיות (מהקרובה לרחוקה), ללא תאריך, וקודמות (מהחדשה לישנה). */
export function groupActivities(list, today = todayIso()) {
    const upcoming = [];
    const ongoing = [];
    const past = [];
    for (const a of list) {
        if (!a.startDate)
            ongoing.push(a);
        else if ((a.endDate || a.startDate) >= today)
            upcoming.push(a);
        else
            past.push(a);
    }
    const byFeatured = (x, y) => Number(!!y.featured) - Number(!!x.featured);
    upcoming.sort((x, y) => (x.startDate < y.startDate ? -1 : x.startDate > y.startDate ? 1 : 0));
    past.sort((x, y) => (x.startDate > y.startDate ? -1 : x.startDate < y.startDate ? 1 : 0));
    ongoing.sort((x, y) => byFeatured(x, y) || x.title.localeCompare(y.title, 'he'));
    return { upcoming, ongoing, past };
}
export function sortTributes(list) {
    return [...list].sort((a, b) => {
        if (a.date && b.date)
            return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
        if (a.date)
            return -1;
        if (b.date)
            return 1;
        return (a.title || '').localeCompare(b.title || '', 'he');
    });
}
export function sortGallery(list) {
    return [...list].sort((a, b) => {
        const ao = typeof a.order === 'number' ? a.order : 1e9;
        const bo = typeof b.order === 'number' ? b.order : 1e9;
        if (ao !== bo)
            return ao - bo;
        return (b.date || '').localeCompare(a.date || '');
    });
}
