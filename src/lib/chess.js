import { Chess } from 'chess.js';
export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/**
 * מפענח רצף מסעים ("1. e4 e5 2. Nf3") או PGN מלא כולל כותרות והערות {…}.
 * הערות מתוך ה-PGN משויכות למסע שאחריו הופיעו.
 */
export function parseLine(text, notes) {
    const src = (text || '').trim();
    const chess = new Chess();
    const empty = { plies: [], startFen: START_FEN, headers: {} };
    if (!src)
        return empty;
    try {
        chess.loadPgn(src);
    }
    catch (e) {
        return { ...empty, error: e.message || 'רצף מסעים לא חוקי' };
    }
    const headers = {};
    for (const [k, v] of Object.entries(chess.header()))
        if (typeof v === 'string' && v && v !== '?')
            headers[k] = v;
    const comments = new Map(chess.getComments().map((c) => [c.fen, c.comment]));
    const startFen = headers.FEN || START_FEN;
    const history = chess.history({ verbose: true });
    const plies = history.map((m, i) => ({
        san: m.san,
        fen: m.after,
        from: m.from,
        to: m.to,
        moveNo: Number(m.before.split(' ')[5]),
        color: m.color,
        note: notes?.[i]?.trim() || comments.get(m.after) || undefined,
    }));
    return { plies, startFen, headers };
}
/** פיצול קובץ PGN עם כמה משחקים */
export function splitPgn(text) {
    const norm = text.replace(/\r\n?/g, '\n').trim();
    if (!norm)
        return [];
    const parts = norm.split(/\n\s*\n(?=\[Event\s)/);
    return parts.map((p) => p.trim()).filter(Boolean);
}
/** "1. e4 e5 2. Nf3" מתוך רשימת מסעים */
export function movesText(plies) {
    return plies
        .map((p, i) => (p.color === 'w' ? `${p.moveNo}. ${p.san}` : i === 0 ? `${p.moveNo}... ${p.san}` : p.san))
        .join(' ');
}
/** תאריך PGN ("1976.10.27", "1976.??.??") לפורמט ISO חלקי */
export function pgnDateToIso(d) {
    if (!d)
        return '';
    const [y, m, day] = d.split('.');
    if (!/^\d{4}$/.test(y || ''))
        return '';
    if (!/^\d{2}$/.test(m || ''))
        return y;
    if (!/^\d{2}$/.test(day || ''))
        return `${y}-${m}`;
    return `${y}-${m}-${day}`;
}
export const RESULT_LABEL = {
    '1-0': 'ניצחון ללבן',
    '0-1': 'ניצחון לשחור',
    '1/2-1/2': 'תיקו',
    '*': 'לא הסתיים',
};
