import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Seo } from '../../components/Seo';
import { ActivityCard, EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { groupActivities, listPublished } from '../../lib/content';
import { useAsync } from '../../lib/useAsync';
function Group({ id, title, items }) {
    if (!items.length)
        return null;
    return (_jsxs("section", { className: "activity-group", "aria-labelledby": id, children: [_jsx("h2", { id: id, children: title }), _jsx("div", { className: "card-grid", children: items.map((a) => (_jsx(ActivityCard, { a: a }, a.id))) })] }));
}
export default function Activities() {
    const { data, error, loading } = useAsync(() => listPublished('activities').then((l) => groupActivities(l)), []);
    const total = data ? data.upcoming.length + data.ongoing.length + data.past.length : 0;
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05EA \u05D4\u05E2\u05DE\u05D5\u05EA\u05D4", description: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA \u05D4\u05E9\u05D7\u05DE\u05D8 \u05E9\u05DC \u05E2\u05DE\u05D5\u05EA\u05EA \u05DC\u05D0\u05D5\u05DF \u05DC\u05D3\u05E8\u05DE\u05DF \u05DC\u05E7\u05D9\u05D3\u05D5\u05DD \u05D4\u05E9\u05D7\u05DE\u05D8." }), _jsx(PageHeader, { title: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05EA \u05D4\u05E2\u05DE\u05D5\u05EA\u05D4" }), _jsx("div", { className: "container", children: loading ? (_jsx(Loading, {})) : error ? (_jsx(ErrorNote, { error: error })) : total === 0 ? (_jsx(EmptyState, { children: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA \u05D9\u05E4\u05D5\u05E8\u05E1\u05DE\u05D5 \u05DB\u05D0\u05DF \u05D1\u05E7\u05E8\u05D5\u05D1." })) : (_jsxs(_Fragment, { children: [_jsx(Group, { id: "upcoming", title: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA \u05E7\u05E8\u05D5\u05D1\u05D5\u05EA", items: data.upcoming }), _jsx(Group, { id: "ongoing", title: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA \u05E9\u05D5\u05D8\u05E4\u05D5\u05EA", items: data.ongoing }), _jsx(Group, { id: "past", title: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA \u05E7\u05D5\u05D3\u05DE\u05D5\u05EA", items: data.past })] })) })] }));
}
