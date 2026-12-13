import type { Kind } from './types';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'url'
  | 'email'
  | 'tel'
  | 'checkbox'
  | 'image'
  | 'number'
  | 'select'
  | 'moves'
  | 'pgn'
  | 'movenotes';

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  /** שדה שמומלץ למלא — יסומן "להשלמה" בממשק הניהול בלבד כשהוא ריק */
  recommended?: boolean;
  ltr?: boolean;
  options?: { value: string; label: string }[];
}

export interface KindDef {
  kind: Kind;
  label: string;
  singular: string;
  /** שדה הכותרת להצגה ברשימות */
  titleField: string;
  fields: FieldDef[];
  publicPath?: (id: string) => string;
}

const LEVELS = [
  { value: '', label: '—' },
  { value: 'מתחילים', label: 'מתחילים' },
  { value: 'בינוני', label: 'בינוני' },
  { value: 'מתקדמים', label: 'מתקדמים' },
];
const SIDES = [
  { value: 'white', label: 'לבן' },
  { value: 'black', label: 'שחור' },
];
const RESULTS = [
  { value: '', label: '—' },
  { value: '1-0', label: '1-0 (ניצחון ללבן)' },
  { value: '0-1', label: '0-1 (ניצחון לשחור)' },
  { value: '1/2-1/2', label: '½-½ (תיקו)' },
  { value: '*', label: 'לא ידוע / לא הסתיים' },
];

const bodyHelp = 'פסקאות מופרדות בשורה ריקה. קישורים וכתובות דוא"ל יהפכו ללחיצים אוטומטית.';

export const KINDS: Record<Exclude<Kind, 'pages'>, KindDef> = {
  activities: {
    kind: 'activities',
    label: 'פעילויות',
    singular: 'פעילות',
    titleField: 'title',
    publicPath: (id) => `/activities/${id}`,
    fields: [
      { name: 'title', label: 'שם הפעילות', type: 'text', required: true },
      { name: 'summary', label: 'תקציר', type: 'textarea', help: 'משפט או שניים שיוצגו ברשימות ובתצוגה המקדימה בשיתוף.', recommended: true },
      { name: 'body', label: 'תיאור מלא', type: 'textarea', help: bodyHelp, recommended: true },
      { name: 'image', label: 'תמונה', type: 'image' },
      { name: 'startDate', label: 'תאריך', type: 'date', help: 'השאירו ריק לפעילות שוטפת ללא תאריך.' },
      { name: 'endDate', label: 'תאריך סיום (אופציונלי)', type: 'date' },
      { name: 'time', label: 'שעה', type: 'text', help: 'לדוגמה: 17:00–19:00' },
      { name: 'location', label: 'מקום', type: 'text' },
      { name: 'linkUrl', label: 'קישור להרשמה או לפרטים', type: 'url', ltr: true },
      { name: 'linkLabel', label: 'טקסט הכפתור לקישור', type: 'text', help: 'ברירת מחדל: "להרשמה ולפרטים"' },
      { name: 'featured', label: 'הבלטה בדף הבית', type: 'checkbox' },
    ],
  },
  announcements: {
    kind: 'announcements',
    label: 'הודעות',
    singular: 'הודעה',
    titleField: 'title',
    publicPath: (id) => `/announcements/${id}`,
    fields: [
      { name: 'title', label: 'כותרת', type: 'text', required: true },
      { name: 'publishDate', label: 'תאריך פרסום', type: 'date', help: 'אם יישאר ריק, ייקבע תאריך היום בעת הפרסום.' },
      { name: 'summary', label: 'תקציר', type: 'textarea', recommended: true },
      { name: 'body', label: 'תוכן ההודעה', type: 'textarea', help: bodyHelp, recommended: true },
      { name: 'image', label: 'תמונה', type: 'image' },
    ],
  },
  eulogies: {
    kind: 'eulogies',
    label: 'הספדים',
    singular: 'הספד',
    titleField: 'title',
    publicPath: (id) => `/memorial/eulogies/${id}`,
    fields: [
      { name: 'title', label: 'כותרת', type: 'text', required: true },
      { name: 'author', label: 'שם הכותב/ת', type: 'text', help: 'אם ידוע.' },
      { name: 'date', label: 'תאריך', type: 'date', help: 'אם ידוע.' },
      { name: 'body', label: 'טקסט', type: 'textarea', help: bodyHelp, recommended: true },
      { name: 'image', label: 'תמונה', type: 'image' },
    ],
  },
  letters: {
    kind: 'letters',
    label: 'מכתבים',
    singular: 'מכתב',
    titleField: 'title',
    publicPath: (id) => `/memorial/letters/${id}`,
    fields: [
      { name: 'title', label: 'כותרת', type: 'text', required: true },
      { name: 'author', label: 'שם הכותב/ת', type: 'text', help: 'אם ידוע.' },
      { name: 'date', label: 'תאריך', type: 'date', help: 'אם ידוע.' },
      { name: 'body', label: 'טקסט', type: 'textarea', help: bodyHelp, recommended: true },
      { name: 'image', label: 'תמונה', type: 'image' },
    ],
  },
  comments: {
    kind: 'comments',
    label: 'תגובות',
    singular: 'תגובה',
    titleField: 'name',
    fields: [
      { name: 'name', label: 'שם הכותב/ת', type: 'text', required: true },
      { name: 'relation', label: 'קשר ללאון', type: 'text' },
      { name: 'body', label: 'התגובה', type: 'textarea', required: true },
      { name: 'target', label: 'שייכת ל', type: 'text', ltr: true, required: true, help: 'eulogies/{מזהה} או letters/{מזהה}' },
    ],
  },
  openings: {
    kind: 'openings',
    label: 'פתיחות',
    singular: 'פתיחה',
    titleField: 'title',
    publicPath: (id) => `/openings/${id}`,
    fields: [
      { name: 'title', label: 'שם הפתיחה בעברית', type: 'text', required: true },
      { name: 'nameEn', label: 'שם באנגלית', type: 'text', ltr: true, recommended: true },
      { name: 'eco', label: 'קוד ECO', type: 'text', ltr: true, help: 'לדוגמה: C54' },
      { name: 'level', label: 'רמה', type: 'select', options: LEVELS },
      { name: 'summary', label: 'תקציר', type: 'textarea', recommended: true, help: 'שניים־שלושה משפטים: מה הרעיון של הפתיחה.' },
      { name: 'moves', label: 'המסעים', type: 'moves', required: true, help: 'בכתיב אלגברי באנגלית, למשל: 1. e4 e5 2. Nf3 Nc6' },
      { name: 'moveNotes', label: 'הסבר לכל מסע', type: 'movenotes', recommended: true },
      { name: 'ideasWhite', label: 'רעיונות ללבן', type: 'textarea', recommended: true },
      { name: 'ideasBlack', label: 'רעיונות לשחור', type: 'textarea', recommended: true },
      { name: 'pitfalls', label: 'מלכודות וטעויות נפוצות', type: 'textarea' },
      { name: 'furtherStudy', label: 'להעמקה: וריאנטים חשובים', type: 'textarea' },
      { name: 'orientation', label: 'הצגת הלוח מצד', type: 'select', options: SIDES },
      { name: 'order', label: 'סדר הצגה', type: 'number' },
    ],
  },
  games: {
    kind: 'games',
    label: 'המשחקים של לאון',
    singular: 'משחק',
    titleField: 'title',
    publicPath: (id) => `/memorial/games/${id}`,
    fields: [
      { name: 'pgn', label: 'PGN של המשחק', type: 'pgn', required: true, help: 'הדביקו את המשחק בפורמט PGN. הערות בסוגריים מסולסלים {…} יוצגו ליד המסעים.' },
      { name: 'title', label: 'כותרת', type: 'text', required: true, help: 'לדוגמה: לדרמן – כהן, אליפות ישראל 1976' },
      { name: 'white', label: 'לבן', type: 'text' },
      { name: 'black', label: 'שחור', type: 'text' },
      { name: 'result', label: 'תוצאה', type: 'select', options: RESULTS },
      { name: 'event', label: 'תחרות', type: 'text' },
      { name: 'site', label: 'מקום', type: 'text' },
      { name: 'date', label: 'תאריך', type: 'text', ltr: true, help: 'YYYY, YYYY-MM או YYYY-MM-DD' },
      { name: 'round', label: 'סיבוב', type: 'text', ltr: true },
      { name: 'eco', label: 'קוד ECO', type: 'text', ltr: true },
      { name: 'opening', label: 'פתיחה', type: 'text' },
      { name: 'intro', label: 'על המשחק', type: 'textarea', help: 'רקע, הקשר או זיכרון הקשור למשחק.' },
      { name: 'orientation', label: 'הצגת הלוח מצד', type: 'select', options: SIDES, help: 'בדרך כלל מצד הצבע שבו שיחק לאון.' },
      { name: 'featured', label: 'משחק נבחר (מוצג בעמוד הזיכרון)', type: 'checkbox' },
      { name: 'source', label: 'מקור', type: 'text', help: 'מאיפה הגיע המשחק (מאגר, טופס משחק מקורי, ספר…).' },
    ],
  },
  gallery: {
    kind: 'gallery',
    label: 'גלריית תמונות',
    singular: 'תמונה',
    titleField: 'caption',
    publicPath: () => `/memorial#gallery`,
    fields: [
      { name: 'image', label: 'תמונה', type: 'image', required: true },
      { name: 'caption', label: 'כיתוב (מוצג מתחת לתמונה)', type: 'text', recommended: true },
      { name: 'year', label: 'שנה', type: 'number', recommended: true, help: 'לסידור בציר הזמן. אפשר גם שנה משוערת.' },
      { name: 'approx', label: 'השנה משוערת', type: 'checkbox' },
      { name: 'date', label: 'תאריך מדויק', type: 'date', help: 'אם ידוע. גובר על השנה.' },
      { name: 'order', label: 'סדר בתוך השנה', type: 'number', help: 'מספר נמוך יוצג קודם.' },
    ],
  },
};

export const PAGE_DEFS: Record<'home' | 'memorial' | 'about', { label: string; publicPath: string; fields: FieldDef[] }> = {
  home: {
    label: 'דף הבית',
    publicPath: '/',
    fields: [
      { name: 'intro', label: 'משפט קצר על מטרת העמותה', type: 'textarea', recommended: true },
      { name: 'memorialTeaser', label: 'טקסט לפינת הזיכרון', type: 'textarea', recommended: true, help: 'כמה שורות שיוצגו בדף הבית עם קישור לעמוד הזיכרון.' },
    ],
  },
  memorial: {
    label: 'לזכרו של לאון',
    publicPath: '/memorial',
    fields: [
      { name: 'image', label: 'תמונה ראשית', type: 'image', recommended: true },
      { name: 'lifeStory', label: 'סיפור חייו', type: 'textarea', recommended: true, help: bodyHelp },
    ],
  },
  about: {
    label: 'אודות העמותה',
    publicPath: '/about',
    fields: [
      { name: 'body', label: 'מטרות העמותה והקשר להנצחת לאון', type: 'textarea', recommended: true, help: bodyHelp },
      { name: 'image', label: 'תמונה', type: 'image' },
      { name: 'contactEmail', label: 'דוא"ל ציבורי ליצירת קשר', type: 'email', ltr: true, recommended: true, help: 'כתובת שתוצג לציבור — נפרדת מחשבון הניהול.' },
      { name: 'contactPhone', label: 'טלפון ציבורי', type: 'tel', ltr: true },
      { name: 'contactAddress', label: 'כתובת', type: 'text' },
      { name: 'contactNote', label: 'הערה נוספת ליצירת קשר', type: 'textarea' },
    ],
  },
};
