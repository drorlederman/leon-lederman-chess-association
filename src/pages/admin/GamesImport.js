import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { newDocId, saveDoc } from '../../lib/admin';
import { parseLine, splitPgn } from '../../lib/chess';
import { fieldsFromPgn } from './ChessFields';
export default function GamesImport() {
    const [text, setText] = useState('');
    const [publish, setPublish] = useState(false);
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(null);
    const [progress, setProgress] = useState(0);
    const items = useMemo(() => splitPgn(text).map((pgn) => {
        const r = parseLine(pgn);
        return { pgn, data: fieldsFromPgn(pgn), plies: r.plies.length, error: r.error };
    }), [text]);
    const valid = items.filter((i) => !i.error && i.plies > 0);
    async function onFile(file) {
        if (!file)
            return;
        setText(await file.text());
        setDone(null);
    }
    async function run() {
        setBusy(true);
        setProgress(0);
        let ok = 0;
        let failed = 0;
        for (const it of valid) {
            try {
                const data = { title: 'משחק ללא כותרת', orientation: 'white', ...it.data, pgn: it.pgn, source: 'ייבוא PGN' };
                await saveDoc('games', newDocId('games'), data, publish ? 'published' : 'draft', null);
                ok++;
            }
            catch (e) {
                console.error(e);
                failed++;
            }
            setProgress(ok + failed);
        }
        setDone({ ok, failed });
        setBusy(false);
    }
    return (_jsxs("div", { className: "editor", children: [_jsxs("p", { className: "crumbs", children: [_jsx(Link, { to: "/admin", children: "\u05E0\u05D9\u05D4\u05D5\u05DC" }), " \u203A ", _jsx(Link, { to: "/admin/games", children: "\u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF" })] }), _jsx("h1", { children: "\u05D9\u05D9\u05D1\u05D5\u05D0 \u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05DE\u05E7\u05D5\u05D1\u05E5 PGN" }), _jsx("p", { className: "muted", children: "\u05D0\u05E4\u05E9\u05E8 \u05DC\u05D1\u05D7\u05D5\u05E8 \u05E7\u05D5\u05D1\u05E5 \u200E.pgn\u200E \u05E2\u05DD \u05DE\u05E9\u05D7\u05E7 \u05D0\u05D7\u05D3 \u05D0\u05D5 \u05E8\u05D1\u05D9\u05DD, \u05D0\u05D5 \u05DC\u05D4\u05D3\u05D1\u05D9\u05E7 \u05D0\u05EA \u05D4\u05D8\u05E7\u05E1\u05D8. \u05DB\u05DC \u05DE\u05E9\u05D7\u05E7 \u05D9\u05D9\u05E9\u05DE\u05E8 \u05DB\u05E4\u05E8\u05D9\u05D8 \u05E0\u05E4\u05E8\u05D3." }), _jsxs("div", { className: "editor-form", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "pgn-file", children: "\u05E7\u05D5\u05D1\u05E5 PGN" }), _jsx("input", { id: "pgn-file", type: "file", accept: ".pgn,text/plain,application/x-chess-pgn", onChange: (e) => onFile(e.target.files?.[0]) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "pgn-text", children: "\u05D0\u05D5 \u05D4\u05D3\u05D1\u05E7\u05EA PGN" }), _jsx("textarea", { id: "pgn-text", dir: "ltr", className: "mono", rows: 10, value: text, onChange: (e) => { setText(e.target.value); setDone(null); } })] }), items.length > 0 && (_jsxs(_Fragment, { children: [_jsxs("p", { role: "status", children: ["\u05E0\u05DE\u05E6\u05D0\u05D5 ", items.length, " \u05DE\u05E9\u05D7\u05E7\u05D9\u05DD, \u05DE\u05EA\u05D5\u05DB\u05DD ", valid.length, " \u05EA\u05E7\u05D9\u05E0\u05D9\u05DD.", items.length - valid.length > 0 && ` ${items.length - valid.length} יידלגו בגלל שגיאה.`] }), _jsxs("ul", { className: "import-preview", children: [items.slice(0, 50).map((it, i) => (_jsxs("li", { className: it.error ? 'error-note' : undefined, children: [_jsx("bdi", { children: it.data.title || `משחק ${i + 1}` }), " \u2014 ", it.error ? `שגיאה: ${it.error}` : `${it.plies} חצאי מסעים`] }, i))), items.length > 50 && _jsxs("li", { className: "muted", children: ["\u05D5\u05E2\u05D5\u05D3 ", items.length - 50, "\u2026"] })] }), _jsxs("div", { className: "field field-check", children: [_jsx("input", { id: "pub", type: "checkbox", checked: publish, onChange: (e) => setPublish(e.target.checked) }), _jsx("label", { htmlFor: "pub", children: "\u05DC\u05E4\u05E8\u05E1\u05DD \u05DE\u05D9\u05D3 (\u05D0\u05D7\u05E8\u05EA \u05D9\u05D9\u05E9\u05DE\u05E8\u05D5 \u05DB\u05D8\u05D9\u05D5\u05D8\u05D5\u05EA)" })] }), _jsxs("div", { className: "row-actions", children: [_jsxs("button", { type: "button", className: "btn btn-primary", disabled: busy || !valid.length, onClick: run, children: ["\u05D9\u05D9\u05D1\u05D5\u05D0 ", valid.length, " \u05DE\u05E9\u05D7\u05E7\u05D9\u05DD"] }), busy && (_jsxs("span", { role: "status", children: ["\u05DE\u05D9\u05D9\u05D1\u05D0\u2026 ", progress, "/", valid.length] }))] })] })), done && (_jsxs("p", { className: done.failed ? 'error-note' : 'ok-note', role: "status", children: ["\u05D9\u05D5\u05D1\u05D0\u05D5 ", done.ok, " \u05DE\u05E9\u05D7\u05E7\u05D9\u05DD", done.failed ? `, ${done.failed} נכשלו` : '', ".", ' ', _jsx(Link, { to: "/admin/games", children: "\u05DC\u05E8\u05E9\u05D9\u05DE\u05EA \u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD" })] }))] })] }));
}
