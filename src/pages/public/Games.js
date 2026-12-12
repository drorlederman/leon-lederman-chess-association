import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { linkify, RichText } from '../../components/RichText';
import { LazyViewer } from '../../components/chess/LazyViewer';
import { getPublished, listPublished } from '../../lib/content';
import { parseLine, RESULT_LABEL } from '../../lib/chess';
import { useAsync } from '../../lib/useAsync';
import NotFound from './NotFound';
export function sortGames(list) {
    return [...list].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (a.title || '').localeCompare(b.title || '', 'he'));
}
export function gameYear(g) {
    return (g.date || '').slice(0, 4);
}
function resultText(r) {
    if (!r)
        return '';
    return r === '1/2-1/2' ? '½-½' : r;
}
export function GameRow({ g }) {
    return (_jsx("li", { className: "tribute-item game-item", children: _jsxs(Link, { to: `/memorial/games/${g.id}`, children: [_jsx("span", { className: "tribute-title", children: g.title }), _jsxs("span", { className: "meta", children: [[g.event, gameYear(g)].filter(Boolean).join(' · '), g.result && (_jsxs(_Fragment, { children: [' · ', _jsx("bdi", { dir: "ltr", children: resultText(g.result) })] })), g.opening && ` · ${g.opening}`] })] }) }));
}
export default function Games() {
    const { data, error, loading } = useAsync(() => listPublished('games').then(sortGames), []);
    const [q, setQ] = useState('');
    const filtered = useMemo(() => {
        const t = q.trim().toLowerCase();
        if (!t || !data)
            return data ?? [];
        return data.filter((g) => [g.title, g.white, g.black, g.event, g.site, g.date, g.opening, g.eco].some((v) => v?.toLowerCase().includes(t)));
    }, [data, q]);
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: "\u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF", description: "\u05DE\u05E9\u05D7\u05E7\u05D9 \u05E9\u05D7\u05DE\u05D8 \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF \u05DC\u05D3\u05E8\u05DE\u05DF, \u05E2\u05DD \u05DC\u05D5\u05D7 \u05D0\u05D9\u05E0\u05D8\u05E8\u05D0\u05E7\u05D8\u05D9\u05D1\u05D9 \u05DC\u05DE\u05E2\u05D1\u05E8 \u05DE\u05E1\u05E2 \u05D0\u05D7\u05E8 \u05DE\u05E1\u05E2." }), _jsx(PageHeader, { kicker: "\u05DC\u05D6\u05DB\u05E8\u05D5 \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF", title: "\u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF", lead: "\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05E9\u05E9\u05D9\u05D7\u05E7 \u05DC\u05D0\u05D5\u05DF \u05DC\u05D0\u05D5\u05E8\u05DA \u05D4\u05E9\u05E0\u05D9\u05DD. \u05D1\u05D7\u05E8\u05D5 \u05DE\u05E9\u05D7\u05E7 \u05DB\u05D3\u05D9 \u05DC\u05E2\u05D1\u05D5\u05E8 \u05E2\u05DC\u05D9\u05D5 \u05DE\u05E1\u05E2 \u05D0\u05D7\u05E8 \u05DE\u05E1\u05E2." }), _jsxs("div", { className: "container narrow", children: [loading ? (_jsx(Loading, {})) : error ? (_jsx(ErrorNote, { error: error })) : !data.length ? (_jsx(EmptyState, { children: "\u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05D9\u05EA\u05D5\u05D5\u05E1\u05E4\u05D5 \u05DB\u05D0\u05DF \u05D1\u05E7\u05E8\u05D5\u05D1." })) : (_jsxs(_Fragment, { children: [data.length > 8 && (_jsxs("div", { className: "field games-search", children: [_jsx("label", { htmlFor: "games-q", children: "\u05D7\u05D9\u05E4\u05D5\u05E9 \u05DC\u05E4\u05D9 \u05D9\u05E8\u05D9\u05D1, \u05EA\u05D7\u05E8\u05D5\u05EA, \u05E9\u05E0\u05D4 \u05D0\u05D5 \u05E4\u05EA\u05D9\u05D7\u05D4" }), _jsx("input", { id: "games-q", type: "search", value: q, onChange: (e) => setQ(e.target.value) }), _jsxs("p", { className: "hint", role: "status", "aria-live": "polite", children: [filtered.length, " \u05DE\u05E9\u05D7\u05E7\u05D9\u05DD"] })] })), _jsx("ul", { className: "tribute-list games-list", children: filtered.map((g) => (_jsx(GameRow, { g: g }, g.id))) })] })), _jsx("p", { children: _jsx(Link, { to: "/memorial", className: "more-link", children: "\u05D7\u05D6\u05E8\u05D4 \u05DC\u05E2\u05DE\u05D5\u05D3 \u05D4\u05D6\u05D9\u05DB\u05E8\u05D5\u05DF" }) })] })] }));
}
export function GameView({ g }) {
    const line = parseLine(g.pgn);
    const facts = [
        ['לבן', g.white],
        ['שחור', g.black],
        ['תוצאה', g.result ? `${resultText(g.result)}${RESULT_LABEL[g.result] ? ` (${RESULT_LABEL[g.result]})` : ''}` : undefined],
        ['תחרות', g.event],
        ['מקום', g.site],
        ['תאריך', g.date],
        ['סיבוב', g.round],
        ['פתיחה', [g.opening, g.eco && `ECO ${g.eco}`].filter(Boolean).join(' · ') || undefined],
    ];
    return (_jsxs("article", { className: "content-article", children: [_jsx("header", { className: "article-header", children: _jsxs("div", { className: "container narrow", children: [_jsxs("p", { className: "kicker", children: [_jsx(Link, { to: "/memorial", children: "\u05DC\u05D6\u05DB\u05E8\u05D5 \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF" }), " \u00B7 ", _jsx(Link, { to: "/memorial/games", children: "\u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF" })] }), _jsx("h1", { children: g.title })] }) }), _jsxs("div", { className: "container narrow", children: [_jsx("dl", { className: "details", children: facts
                            .filter(([, v]) => v)
                            .map(([k, v]) => (_jsxs("div", { children: [_jsx("dt", { children: k }), _jsx("dd", { children: _jsx("bdi", { children: v }) })] }, k))) }), _jsx(RichText, { text: g.intro })] }), _jsxs("div", { className: "container", children: [line.error ? (_jsxs("p", { className: "error-note", children: ["\u05DC\u05D0 \u05E0\u05D9\u05EA\u05DF \u05DC\u05D4\u05E6\u05D9\u05D2 \u05D0\u05EA \u05D4\u05DE\u05E9\u05D7\u05E7: ", line.error] })) : (_jsx(LazyViewer, { plies: line.plies, startFen: line.startFen, orientation: g.orientation, label: `לוח: ${g.title}`, emptyNote: "" })), g.source && _jsxs("p", { className: "meta game-source", children: ["\u05DE\u05E7\u05D5\u05E8: ", linkify(g.source, "src")] })] })] }));
}
export function GamePage() {
    const { id = '' } = useParams();
    const { data, error, loading } = useAsync(() => getPublished('games', id), [id]);
    if (loading)
        return _jsx(Loading, {});
    if (error)
        return _jsx(ErrorNote, { error: error });
    if (!data)
        return _jsx(NotFound, {});
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: data.title, description: truncate(data.intro) || `משחק של לאון לדרמן${data.event ? ` — ${data.event}` : ''}`, type: "article" }), _jsx(GameView, { g: data })] }));
}
