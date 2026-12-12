/** שדות מומלצים/חובה שעדיין ריקים — מוצגים כ"להשלמה" בממשק הניהול בלבד */
export function missingFields(fields, data) {
    return fields.filter((f) => {
        if (!f.recommended && !f.required)
            return false;
        const v = data?.[f.name];
        if (f.type === 'image')
            return !(v && typeof v === 'object' && v.path);
        return v === undefined || v === null || (typeof v === 'string' && !v.trim());
    });
}
/** תמונות ללא טקסט חלופי */
export function imagesMissingAlt(fields, data) {
    return fields.filter((f) => {
        if (f.type !== 'image')
            return false;
        const v = data?.[f.name];
        return !!v?.path && !v.alt?.trim();
    });
}
