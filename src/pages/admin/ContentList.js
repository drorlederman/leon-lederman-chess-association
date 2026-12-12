import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams } from 'react-router-dom';
import { adminList } from '../../lib/admin';
import { KINDS } from '../../lib/schemas';
import { useAsync } from '../../lib/useAsync';
import { DateText, ErrorNote, Loading } from '../../components/ui';
import { StatusBadge } from './Dashboard';
import { imagesMissingAlt, missingFields } from './missing';
import NotFound from '../public/NotFound';
export default function ContentList() {
    const { kind = '' } = useParams();
    const def = KINDS[kind];
    const { data, error, loading } = useAsync(() => (def ? adminList(def.kind) : Promise.resolve([])), [kind]);
    if (!def)
        return _jsx(NotFound, {});
    const items = (data ?? []).sort((a, b) => {
        const da = (a.startDate || a.publishDate || a.date || '');
        const dbb = (b.startDate || b.publishDate || b.date || '');
        return dbb.localeCompare(da);
    });
    return (_jsxs("div", { children: [_jsxs("div", { className: "admin-title-row", children: [_jsx("h1", { children: def.label }), _jsxs("div", { className: "row-actions", children: [def.kind === 'games' && (_jsx(Link, { to: "/admin/games/import", className: "btn btn-ghost", children: "\u05D9\u05D9\u05D1\u05D5\u05D0 \u05DE\u05E7\u05D5\u05D1\u05E5 PGN" })), _jsxs(Link, { to: `/admin/${def.kind}/new`, className: "btn btn-primary", children: ["\u05D4\u05D5\u05E1\u05E4\u05EA ", def.singular] })] })] }), loading ? (_jsx(Loading, {})) : error ? (_jsx(ErrorNote, { error: error })) : items.length === 0 ? (_jsx("p", { className: "empty-state", children: "\u05D0\u05D9\u05DF \u05E4\u05E8\u05D9\u05D8\u05D9\u05DD \u05E2\u05D3\u05D9\u05D9\u05DF." })) : (_jsxs("table", { className: "admin-table", children: [_jsxs("caption", { className: "visually-hidden", children: ["\u05E8\u05E9\u05D9\u05DE\u05EA ", def.label] }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: def.kind === 'gallery' ? 'כיתוב' : 'כותרת' }), _jsx("th", { scope: "col", children: "\u05EA\u05D0\u05E8\u05D9\u05DA" }), _jsx("th", { scope: "col", children: "\u05DE\u05E6\u05D1" }), _jsx("th", { scope: "col", children: "\u05D4\u05E2\u05E8\u05D5\u05EA" })] }) }), _jsx("tbody", { children: items.map((item) => {
                            const title = item[def.titleField] || item.image?.alt || 'ללא כותרת';
                            const missing = missingFields(def.fields, item);
                            const noAlt = imagesMissingAlt(def.fields, item);
                            return (_jsxs("tr", { children: [_jsxs("th", { scope: "row", children: [_jsx(Link, { to: `/admin/${def.kind}/${item.id}`, children: title }), item.featured === true && _jsx("span", { className: "badge badge-wood", children: "\u05DE\u05D5\u05D1\u05DC\u05D8" })] }), _jsx("td", { children: _jsx(DateText, { iso: (item.startDate || item.publishDate || item.date) }) }), _jsx("td", { children: _jsx(StatusBadge, { status: item.status }) }), _jsxs("td", { children: [missing.length > 0 && (_jsxs("span", { className: "badge badge-todo", title: missing.map((f) => f.label).join(', '), children: ["\u05DC\u05D4\u05E9\u05DC\u05DE\u05D4: ", missing.map((f) => f.label).join(', ')] })), noAlt.length > 0 && _jsx("span", { className: "badge badge-todo", children: "\u05D7\u05E1\u05E8 \u05D8\u05E7\u05E1\u05D8 \u05D7\u05DC\u05D5\u05E4\u05D9 \u05DC\u05EA\u05DE\u05D5\u05E0\u05D4" })] })] }, item.id));
                        }) })] }))] }));
}
