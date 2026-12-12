import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LazyViewer } from '../../components/chess/LazyViewer';
import { parseLine } from '../../lib/chess';
import { OpeningMeta } from './Openings';
import { Bidi } from '../../components/Bidi';
function pick(list, exclude) {
    const pool = list.length > 1 ? list.filter((o) => o.id !== exclude) : list;
    return pool[Math.floor(Math.random() * pool.length)];
}
/** פתיחה אקראית בכל כניסה לדף הבית */
export function HomeOpening({ openings }) {
    const [current, setCurrent] = useState(() => pick(openings));
    const line = parseLine(current.moves, current.moveNotes);
    return (_jsx("section", { className: "home-opening", "aria-labelledby": "home-opening-title", children: _jsxs("div", { className: "container", children: [_jsxs("div", { className: "section-head", children: [_jsx("h2", { id: "home-opening-title", children: "\u05E4\u05EA\u05D9\u05D7\u05D4 \u05D1\u05E9\u05D7\u05DE\u05D8" }), _jsx(Link, { to: "/openings", className: "more-link", children: "\u05DC\u05DB\u05DC \u05D4\u05E4\u05EA\u05D9\u05D7\u05D5\u05EA" })] }), _jsxs("div", { className: "home-opening-head", children: [_jsxs("div", { children: [_jsx("h3", { className: "home-opening-name", children: _jsx(Link, { to: `/openings/${current.id}`, children: current.title }) }), _jsx(OpeningMeta, { o: current }), current.summary && (_jsx("p", { className: "home-opening-summary", children: _jsx(Bidi, { text: current.summary }) }))] }), openings.length > 1 && (_jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: () => setCurrent((c) => pick(openings, c.id)), children: "\u05E4\u05EA\u05D9\u05D7\u05D4 \u05D0\u05D7\u05E8\u05EA" }))] }), !line.error && (_jsx(LazyViewer, { plies: line.plies, startFen: line.startFen, orientation: current.orientation, label: `לוח: ${current.title}`, compact: true }, current.id)), _jsx("p", { children: _jsx(Link, { to: `/openings/${current.id}`, className: "more-link", children: "\u05E8\u05E2\u05D9\u05D5\u05E0\u05D5\u05EA, \u05DE\u05DC\u05DB\u05D5\u05D3\u05D5\u05EA \u05D5\u05D5\u05E8\u05D9\u05D0\u05E0\u05D8\u05D9\u05DD \u2014 \u05D1\u05E2\u05DE\u05D5\u05D3 \u05D4\u05E4\u05EA\u05D9\u05D7\u05D4 \u05D4\u05DE\u05DC\u05D0" }) })] }) }));
}
