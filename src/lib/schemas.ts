import type { Kind } from './types';

export type FieldType = 'text' | 'textarea' | 'date' | 'url' | 'email' | 'tel' | 'checkbox' | 'image' | 'number';

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  /** שדה שמומלץ למלא — יסומן "להשלמה" בממשק הניהול בלבד כשהוא ריק */
  recommended?: boolean;
  ltr?: boolean;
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
  gallery: {
    kind: 'gallery',
    label: 'גלריית תמונות',
    singular: 'תמונה',
    titleField: 'caption',
    publicPath: () => `/memorial#gallery`,
    fields: [
      { name: 'image', label: 'תמונה', type: 'image', required: true },
      { name: 'caption', label: 'כיתוב (מוצג מתחת לתמונה)', type: 'text', recommended: true },
      { name: 'date', label: 'תאריך', type: 'date', help: 'אם ידוע.' },
      { name: 'order', label: 'סדר הצגה', type: 'number', help: 'מספר נמוך יוצג קודם.' },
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
