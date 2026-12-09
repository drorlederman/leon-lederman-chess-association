import type { FieldDef } from '../../lib/schemas';

/** שדות מומלצים/חובה שעדיין ריקים — מוצגים כ"להשלמה" בממשק הניהול בלבד */
export function missingFields(fields: FieldDef[], data: Record<string, unknown> | null | undefined): FieldDef[] {
  return fields.filter((f) => {
    if (!f.recommended && !f.required) return false;
    const v = data?.[f.name];
    if (f.type === 'image') return !(v && typeof v === 'object' && (v as { path?: string }).path);
    return v === undefined || v === null || (typeof v === 'string' && !v.trim());
  });
}

/** תמונות ללא טקסט חלופי */
export function imagesMissingAlt(fields: FieldDef[], data: Record<string, unknown> | null | undefined): FieldDef[] {
  return fields.filter((f) => {
    if (f.type !== 'image') return false;
    const v = data?.[f.name] as { path?: string; alt?: string } | undefined;
    return !!v?.path && !v.alt?.trim();
  });
}
