import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo } from 'react';
import { parseLine, pgnDateToIso } from '../../lib/chess';
/** פרטי משחק מתוך כותרות ה-PGN */
export function fieldsFromPgn(pgn) {
    const { headers: h } = parseLine(pgn);
    const out = {};
    if (h.White)
        out.white = h.White;
    if (h.Black)
        out.black = h.Black;
    if (h.Result)
        out.result = h.Result;
    if (h.Event)
        out.event = h.Event;
    if (h.Site)
        out.site = h.Site;
    const date = pgnDateToIso(h.Date);
    if (date)
        out.date = date;
    if (h.Round)
        out.round = h.Round;
    if (h.ECO)
        out.eco = h.ECO;
    if (h.Opening)
        out.opening = [h.Opening, h.Variation].filter(Boolean).join(', ');
    if (h.White || h.Black) {
        const surname = (n) => (n ? n.split(',')[0].trim() : '?');
        out.title = `${surname(h.White)} – ${surname(h.Black)}${h.Event ? `, ${h.Event}` : ''}${date ? ` ${date.slice(0, 4)}` : ''}`;
    }
    if (/lederman/i.test(h.Black || '') && !/lederman/i.test(h.White || ''))
        out.orientation = 'black';
    return out;
}
export function ChessField({ f, value, onChange, form, setMany, todo }) {
    const id = `f-${f.name}`;
    const text = value ?? '';
    const parsed = useMemo(() => (f.type === 'movenotes' ? null : parseLine(text)), [f.type, text]);
    if (f.type === 'movenotes') {
        const line = parseLine(form.moves || '');
        const notes = Array.isArray(value) ? value : [];
        if (!line.plies.length) {
            return (_jsxs("fieldset", { className: "field image-field", children: [_jsx("legend", { children: f.label }), _jsx("p", { className: "hint", children: "\u05D4\u05D6\u05D9\u05E0\u05D5 \u05E7\u05D5\u05D3\u05DD \u05D0\u05EA \u05D4\u05DE\u05E1\u05E2\u05D9\u05DD, \u05D5\u05D0\u05D6 \u05D9\u05D5\u05E4\u05D9\u05E2 \u05DB\u05D0\u05DF \u05E9\u05D3\u05D4 \u05D4\u05E1\u05D1\u05E8 \u05DC\u05DB\u05DC \u05DE\u05E1\u05E2." })] }));
        }
        return (_jsxs("fieldset", { className: "field image-field movenotes", children: [_jsxs("legend", { children: [f.label, todo && _jsx("span", { className: "badge badge-todo", children: "\u05DC\u05D4\u05E9\u05DC\u05DE\u05D4" })] }), line.plies.map((p, i) => (_jsxs("div", { className: "movenote-row", children: [_jsxs("label", { htmlFor: `${id}-${i}`, dir: "ltr", className: "movenote-label", children: [p.moveNo, p.color === 'w' ? '.' : '...', " ", p.san] }), _jsx("textarea", { id: `${id}-${i}`, rows: 2, dir: "auto", value: notes[i] ?? '', onChange: (e) => {
                                const next = [...notes];
                                while (next.length < line.plies.length)
                                    next.push('');
                                next[i] = e.target.value;
                                onChange(next.slice(0, line.plies.length));
                            } })] }, i)))] }));
    }
    return (_jsxs("div", { className: "field", children: [_jsxs("label", { htmlFor: id, children: [f.label, f.required && _jsx("span", { className: "req", children: " (\u05D7\u05D5\u05D1\u05D4)" })] }), _jsx("textarea", { id: id, dir: "ltr", rows: f.type === 'pgn' ? 12 : 4, className: "mono", value: text, "aria-describedby": `${id}-status ${id}-hint`, "aria-invalid": !!parsed?.error || undefined, onChange: (e) => onChange(e.target.value) }), _jsx("p", { id: `${id}-status`, className: parsed?.error ? 'error-note' : 'hint', role: "status", children: !text.trim()
                    ? ''
                    : parsed?.error
                        ? `שגיאה: ${parsed.error}`
                        : `✓ ${parsed.plies.length} חצאי מסעים חוקיים` }), f.help && (_jsx("p", { id: `${id}-hint`, className: "hint", children: f.help })), f.type === 'pgn' && text.trim() && !parsed?.error && (_jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: () => setMany(fieldsFromPgn(text)), children: "\u05DE\u05D9\u05DC\u05D5\u05D9 \u05D4\u05E4\u05E8\u05D8\u05D9\u05DD \u05DE\u05EA\u05D5\u05DA \u05D4-PGN" }))] }));
}
