import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { adminList } from '../../lib/admin';
import { KINDS, PAGE_DEFS } from '../../lib/schemas';
import { useAsync } from '../../lib/useAsync';
import { ErrorNote, Loading } from '../../components/ui';
import { missingFields } from './missing';
async function load() {
    const pages = await adminList('pages');
    const kinds = await Promise.all(Object.values(KINDS).map(async (k) => {
        const items = await adminList(k.kind);
        return {
            def: k,
            total: items.length,
            published: items.filter((i) => i.status === 'published').length,
        };
    }));
    return { pages, kinds };
}
export default function Dashboard() {
    const { data, error, loading } = useAsync(load, []);
    if (loading)
        return _jsx(Loading, {});
    if (error)
        return _jsx(ErrorNote, { error: error });
    const { pages, kinds } = data;
    return (_jsxs("div", { children: [_jsx("h1", { children: "\u05E1\u05E7\u05D9\u05E8\u05D4" }), _jsxs("section", { "aria-labelledby": "pages-title", className: "admin-section", children: [_jsx("h2", { id: "pages-title", children: "\u05E2\u05DE\u05D5\u05D3\u05D9 \u05D4\u05D0\u05EA\u05E8" }), _jsx("ul", { className: "admin-cards", children: Object.keys(PAGE_DEFS).map((id) => {
                            const def = PAGE_DEFS[id];
                            const doc = pages.find((p) => p.id === id);
                            const missing = missingFields(def.fields, doc);
                            return (_jsxs("li", { className: "admin-card", children: [_jsx("h3", { children: _jsx(Link, { to: `/admin/pages/${id}`, children: def.label }) }), _jsx(StatusBadge, { status: doc?.status }), missing.length > 0 && (_jsxs("p", { className: "todo", children: [_jsx("span", { className: "badge badge-todo", children: "\u05DC\u05D4\u05E9\u05DC\u05DE\u05D4" }), " ", missing.map((f) => f.label).join(', ')] }))] }, id));
                        }) })] }), _jsxs("section", { "aria-labelledby": "content-title", className: "admin-section", children: [_jsx("h2", { id: "content-title", children: "\u05EA\u05D5\u05DB\u05DF" }), _jsx("ul", { className: "admin-cards", children: kinds.map(({ def, total, published }) => (_jsxs("li", { className: "admin-card", children: [_jsx("h3", { children: _jsx(Link, { to: `/admin/${def.kind}`, children: def.label }) }), _jsx("p", { className: "muted", children: total === 0 ? 'אין פריטים עדיין' : `${published} מפורסמים מתוך ${total}` }), _jsxs(Link, { to: `/admin/${def.kind}/new`, className: "btn btn-sm btn-ghost", children: ["\u05D4\u05D5\u05E1\u05E4\u05EA ", def.singular] })] }, def.kind))) })] })] }));
}
export function StatusBadge({ status }) {
    if (status === 'published')
        return _jsx("span", { className: "badge badge-ok", children: "\u05DE\u05E4\u05D5\u05E8\u05E1\u05DD" });
    if (status === 'draft')
        return _jsx("span", { className: "badge", children: "\u05D8\u05D9\u05D5\u05D8\u05D4" });
    return _jsx("span", { className: "badge badge-todo", children: "\u05D8\u05E8\u05DD \u05E0\u05D5\u05E6\u05E8" });
}
