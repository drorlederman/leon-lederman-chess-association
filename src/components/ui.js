import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { formatDate, formatDateRange } from '../lib/dates';
import { Img } from './Img';
export function PageHeader({ title, lead, kicker }) {
    return (_jsx("div", { className: "page-header", children: _jsxs("div", { className: "container narrow", children: [kicker && _jsx("p", { className: "kicker", children: kicker }), _jsx("h1", { children: title }), lead && _jsx("div", { className: "lead", children: lead })] }) }));
}
export function EmptyState({ children }) {
    return _jsx("p", { className: "empty-state", children: children });
}
export function Loading() {
    return (_jsxs("div", { className: "loading", role: "status", "aria-live": "polite", children: [_jsx("span", { className: "spinner", "aria-hidden": "true" }), "\u05D8\u05D5\u05E2\u05DF\u2026"] }));
}
export function ErrorNote({ error }) {
    console.error(error);
    return (_jsx("p", { className: "error-note", role: "alert", children: "\u05D0\u05D9\u05E8\u05E2\u05D4 \u05E9\u05D2\u05D9\u05D0\u05D4 \u05D1\u05D8\u05E2\u05D9\u05E0\u05EA \u05D4\u05EA\u05D5\u05DB\u05DF. \u05E0\u05E1\u05D5 \u05DC\u05E8\u05E2\u05E0\u05DF \u05D0\u05EA \u05D4\u05E2\u05DE\u05D5\u05D3." }));
}
/** תאריך עם תגית time תקנית, מבודד מכיוון הטקסט שסביבו */
export function DateText({ iso, end }) {
    if (!iso)
        return null;
    return (_jsx("time", { dateTime: iso, children: _jsx("bdi", { children: end ? formatDateRange(iso, end) : formatDate(iso) }) }));
}
export function ActivityCard({ a, headingLevel = 3 }) {
    const H = `h${headingLevel}`;
    return (_jsxs("article", { className: `card activity-card${a.featured ? ' is-featured' : ''}`, children: [a.image?.path && _jsx(Img, { image: a.image, className: "card-media" }), _jsxs("div", { className: "card-body", children: [a.featured && _jsx("span", { className: "badge", children: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05EA \u05DE\u05D5\u05D1\u05D9\u05DC\u05D4" }), _jsx(H, { className: "card-title", children: _jsx(Link, { to: `/activities/${a.id}`, className: "stretched", children: a.title }) }), (a.startDate || a.location) && (_jsxs("p", { className: "meta", children: [a.startDate && _jsx(DateText, { iso: a.startDate, end: a.endDate }), a.startDate && a.time && _jsxs("span", { children: [" \u00B7 ", _jsx("bdi", { children: a.time })] }), a.location && (_jsxs("span", { children: [a.startDate ? ' · ' : '', a.location] }))] })), a.summary && _jsx("p", { className: "card-summary", children: a.summary })] })] }));
}
export function AnnouncementItem({ n, headingLevel = 3 }) {
    const H = `h${headingLevel}`;
    return (_jsxs("article", { className: "list-item", children: [_jsx("p", { className: "meta", children: _jsx(DateText, { iso: n.publishDate }) }), _jsx(H, { className: "list-title", children: _jsx(Link, { to: `/announcements/${n.id}`, children: n.title }) }), n.summary && _jsx("p", { children: n.summary })] }));
}
export function TributeItem({ t, base }) {
    return (_jsx("li", { className: "tribute-item", children: _jsxs(Link, { to: `/memorial/${base}/${t.id}`, children: [_jsx("span", { className: "tribute-title", children: t.title }), (t.author || t.date) && (_jsxs("span", { className: "meta", children: [t.author, t.author && t.date && ' · ', _jsx(DateText, { iso: t.date })] }))] }) }));
}
