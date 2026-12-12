import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { RichText } from '../../components/RichText';
import { LazyViewer } from '../../components/chess/LazyViewer';
import { getPublished, listPublished } from '../../lib/content';
import { parseLine } from '../../lib/chess';
import { useAsync } from '../../lib/useAsync';
import NotFound from './NotFound';
import { Bidi } from '../../components/Bidi';
export function sortOpenings(list) {
    return [...list].sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title, 'he'));
}
function groupOf(o) {
    const first = (o.moves || '').replace(/^\s*1\.\s*/, '').split(/\s+/)[0];
    if (first === 'e4')
        return '1.e4 — פתיחות רגלי המלך';
    if (first === 'd4')
        return '1.d4 — פתיחות רגלי המלכה';
    return 'פתיחות אגף ופתיחות אחרות';
}
export function OpeningMeta({ o }) {
    return (_jsxs("p", { className: "meta", children: [o.nameEn && (_jsx("bdi", { dir: "ltr", className: "opening-en", children: o.nameEn })), o.eco && (_jsxs(_Fragment, { children: [o.nameEn && ' · ', _jsxs("bdi", { dir: "ltr", children: ["ECO ", o.eco] })] })), o.level && (_jsxs(_Fragment, { children: [(o.nameEn || o.eco) && ' · ', o.level] }))] }));
}
export default function Openings() {
    const { data, error, loading } = useAsync(() => listPublished('openings').then(sortOpenings), []);
    const groups = new Map();
    for (const o of data ?? []) {
        const g = groupOf(o);
        groups.set(g, [...(groups.get(g) ?? []), o]);
    }
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: "\u05E4\u05EA\u05D9\u05D7\u05D5\u05EA \u05D1\u05E9\u05D7\u05DE\u05D8", description: "\u05E4\u05EA\u05D9\u05D7\u05D5\u05EA \u05DE\u05E7\u05D5\u05D1\u05DC\u05D5\u05EA \u05D1\u05E9\u05D7\u05DE\u05D8 \u05E2\u05DD \u05D4\u05E1\u05D1\u05E8 \u05DC\u05DB\u05DC \u05DE\u05E1\u05E2, \u05E8\u05E2\u05D9\u05D5\u05E0\u05D5\u05EA \u05DE\u05E8\u05DB\u05D6\u05D9\u05D9\u05DD \u05D5\u05D8\u05E2\u05D5\u05D9\u05D5\u05EA \u05E0\u05E4\u05D5\u05E6\u05D5\u05EA." }), _jsx(PageHeader, { title: "\u05E4\u05EA\u05D9\u05D7\u05D5\u05EA \u05D1\u05E9\u05D7\u05DE\u05D8", lead: "\u05E4\u05EA\u05D9\u05D7\u05D5\u05EA \u05DE\u05E7\u05D5\u05D1\u05DC\u05D5\u05EA, \u05DE\u05E1\u05E2 \u05D0\u05D7\u05E8 \u05DE\u05E1\u05E2: \u05DE\u05D4 \u05D4\u05DE\u05D8\u05E8\u05D4 \u05E9\u05DC \u05DB\u05DC \u05DE\u05E1\u05E2, \u05D0\u05D9\u05DC\u05D5 \u05EA\u05D5\u05DB\u05E0\u05D9\u05D5\u05EA \u05DE\u05EA\u05D0\u05D9\u05DE\u05D5\u05EA \u05DC\u05DB\u05DC \u05E6\u05D3 \u05D5\u05D0\u05D9\u05DC\u05D5 \u05DE\u05DC\u05DB\u05D5\u05D3\u05D5\u05EA \u05DB\u05D3\u05D0\u05D9 \u05DC\u05D4\u05DB\u05D9\u05E8." }), _jsx("div", { className: "container", children: loading ? (_jsx(Loading, {})) : error ? (_jsx(ErrorNote, { error: error })) : !data.length ? (_jsx(EmptyState, { children: "\u05E4\u05EA\u05D9\u05D7\u05D5\u05EA \u05D9\u05EA\u05D5\u05D5\u05E1\u05E4\u05D5 \u05DB\u05D0\u05DF \u05D1\u05E7\u05E8\u05D5\u05D1." })) : ([...groups.entries()].map(([g, items], gi) => (_jsxs("section", { className: "activity-group", "aria-labelledby": `og-${gi}`, children: [_jsx("h2", { id: `og-${gi}`, children: _jsx("bdi", { children: g }) }), _jsx("ul", { className: "opening-grid", children: items.map((o) => (_jsx("li", { className: "card opening-card", children: _jsxs("div", { className: "card-body", children: [_jsx("h3", { className: "card-title", children: _jsx(Link, { to: `/openings/${o.id}`, className: "stretched", children: o.title }) }), _jsx(OpeningMeta, { o: o }), _jsxs("p", { className: "opening-moves", dir: "ltr", children: [o.moves.split(/\s+/).slice(0, 9).join(' '), o.moves.split(/\s+/).length > 9 ? ' …' : ''] })] }) }, o.id))) })] }, g)))) })] }));
}
export function OpeningView({ o, headingLevel = 1 }) {
    const line = parseLine(o.moves || '', o.moveNotes);
    const H = headingLevel === 1 ? 'h1' : 'h2';
    const Sub = headingLevel === 1 ? 'h2' : 'h3';
    return (_jsxs("article", { className: "content-article", children: [_jsx("header", { className: "article-header", children: _jsxs("div", { className: "container narrow", children: [_jsx("p", { className: "kicker", children: _jsx(Link, { to: "/openings", children: "\u05E4\u05EA\u05D9\u05D7\u05D5\u05EA \u05D1\u05E9\u05D7\u05DE\u05D8" }) }), _jsx(H, { children: o.title }), _jsx(OpeningMeta, { o: o }), o.summary && (_jsx("p", { className: "lead", children: _jsx(Bidi, { text: o.summary }) }))] }) }), _jsx("div", { className: "container", children: line.error ? (_jsxs("p", { className: "error-note", children: ["\u05E8\u05E6\u05E3 \u05D4\u05DE\u05E1\u05E2\u05D9\u05DD \u05D0\u05D9\u05E0\u05D5 \u05D7\u05D5\u05E7\u05D9: ", line.error] })) : (_jsx(LazyViewer, { plies: line.plies, startFen: line.startFen, orientation: o.orientation, label: `לוח: ${o.title}` })) }), _jsxs("div", { className: "container narrow opening-ideas", children: [o.ideasWhite && (_jsxs("section", { children: [_jsx(Sub, { children: "\u05E8\u05E2\u05D9\u05D5\u05E0\u05D5\u05EA \u05DC\u05DC\u05D1\u05DF" }), _jsx(RichText, { text: o.ideasWhite })] })), o.ideasBlack && (_jsxs("section", { children: [_jsx(Sub, { children: "\u05E8\u05E2\u05D9\u05D5\u05E0\u05D5\u05EA \u05DC\u05E9\u05D7\u05D5\u05E8" }), _jsx(RichText, { text: o.ideasBlack })] })), o.pitfalls && (_jsxs("section", { children: [_jsx(Sub, { children: "\u05DE\u05DC\u05DB\u05D5\u05D3\u05D5\u05EA \u05D5\u05D8\u05E2\u05D5\u05D9\u05D5\u05EA \u05E0\u05E4\u05D5\u05E6\u05D5\u05EA" }), _jsx(RichText, { text: o.pitfalls })] })), o.furtherStudy && (_jsxs("section", { children: [_jsx(Sub, { children: "\u05DC\u05D4\u05E2\u05DE\u05E7\u05D4" }), _jsx(RichText, { text: o.furtherStudy })] })), _jsx("p", { children: _jsx(Link, { to: "/openings", className: "more-link", children: "\u05DC\u05DB\u05DC \u05D4\u05E4\u05EA\u05D9\u05D7\u05D5\u05EA" }) })] })] }));
}
export function OpeningPage() {
    const { id = '' } = useParams();
    const { data, error, loading } = useAsync(() => getPublished('openings', id), [id]);
    if (loading)
        return _jsx(Loading, {});
    if (error)
        return _jsx(ErrorNote, { error: error });
    if (!data)
        return _jsx(NotFound, {});
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: `${data.title}${data.nameEn ? ` (${data.nameEn})` : ''}`, description: truncate(data.summary), type: "article" }), _jsx(OpeningView, { o: data })] }));
}
